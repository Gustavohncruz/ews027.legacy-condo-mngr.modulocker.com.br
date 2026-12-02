import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { InjectRedis } from "@nestjs-modules/ioredis";
import Redis from "ioredis";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import {
    LEGACY_DELIVERY_MODE_LABELS,
    LEGACY_DELIVERY_STATUS,
    LegacyDeliveryStatusKey,
    legacyDeliveryStatusOf,
} from "src/common/constants/legacy-delivery-state";
import { BusLegacyStatusCachedService } from "src/components/ec016.message.bus.modulocker.com.br/ews005/legacy-status-cached/legacy-status-cached.service";

/** Os períodos dos indicadores, em horas. */
export const KPI_PERIODS = { '24h': 24, '7d': 24 * 7, '15d': 24 * 15, '30d': 24 * 30 } as const;

export type KpiPeriod = keyof typeof KPI_PERIODS;

export const KPI_DEFAULT_PERIOD: KpiPeriod = '30d';

/** Faixas do tempo entre a entrega na porta e a retirada, em minutos (limite superior). */
export const PICKUP_BINS = [15, 30, 60, 120, 240, 480, 720, 1440, 2880, 4320, 7200, 10080] as const;

/** Faixas da idade da encomenda que ainda está na porta, em horas (limite superior). */
export const BACKLOG_AGE_BINS = [24, 72, 168, 360, 720] as const;

/** Os números de um período, e os do período anterior de mesmo tamanho. */
export interface KpiPeriodCounts {
    delivered: number;
    picked: number;
    collected: number;
    /** Por `STTRANSACAO`: 6 pelo tablet, 9 pelo admin no app, 12 pelo backoffice. */
    canceled: Record<string, number>;
}

export interface KpiPeriodData {
    current: KpiPeriodCounts;
    previous: KpiPeriodCounts;
    /** Das entregues no período, quantas estão vencidas ou com a porta em aberto agora. */
    expiredNow: number;
    doorOpenNow: number;
    pickupMinutesSum: number;
    pickupCount: number;
    /** Retiradas por faixa de {@link PICKUP_BINS}; a última posição é o que passou de todas. */
    pickupHistogram: number[];
    /** `dia da semana (0 = segunda)-hora`, no horário de Brasília. */
    heatmap: { deliveries: Record<string, number>; pickups: Record<string, number> };
    deliveredBySize: Record<string, number>;
    boxesUsed: number;
    recipients: number;
    carriers: Array<{ carrier: number; deliveryMode: number; delivered: number; picked: number; pickupMinutesSum: number; pickupCount: number }>;
    topRecipients: {
        byVolume: KpiRecipient[];
        byExpired: KpiRecipient[];
        bySlowest: KpiRecipient[];
    };
    queue: { total: number; failed: number };
    activations: number;
}

export interface KpiRecipient {
    idUsuario: number;
    name: string;
    unit: string;
    delivered: number;
    expiredNow: number;
    pickupMinutesSum: number;
    pickupCount: number;
}

/** Os indicadores de um modulocker, como o cálculo periódico os grava. */
export interface ModulockerKpi {
    idMcm: number;
    modulockerId: string;
    condoId: string;
    mlSN: string;
    description: string;
    condoDescription: string;
    computedAt: string;
    online: boolean;
    lastKeepAlive: string | null;
    activeUsers: number;
    users: { withApp: number; withoutApp: number; appVersions: Record<string, number>; systems: Record<string, number> };
    /** Um dia por posição, do mais antigo a hoje, no dia de Brasília. */
    days: string[];
    delivered: number[];
    pickedUp: number[];
    /** Uma hora por posição, das 24 últimas, a mais antiga primeiro. */
    hours: string[];
    deliveredByHour: number[];
    pickedUpByHour: number[];
    /** Encomendas na porta agora, por `STTRANSACAO`. */
    openDeposited: Record<string, number>;
    openNotDeposited: Record<string, number>;
    backlog: { overdue: number; byAge: number[] };
    boxesBySize: Record<string, number>;
    /** Sem leitura em cache para o serial, é `null`: a ocupação não é inventada. */
    occupancy: {
        at: string | null;
        byStatus: Record<string, number>;
        bySize: Record<string, Record<string, number>>;
    } | null;
    periods: Record<KpiPeriod, KpiPeriodData>;
}

export interface CondoAdminKpiFilter {
    condoId?: string;
    modulockerId?: string;
}

type PeriodRows = Awaited<ReturnType<CondoAdminKpiService['periodRows']>>;

type PeriodRowsIndex = { [K in keyof PeriodRows]: Map<number, Map<string, any[]>> };

interface KpiWindow {
    period: KpiPeriod;
    previous: 0 | 1;
    since: Date;
    until: Date;
}

/**
 * Os KPIs das encomendas dos condomínios que ainda estão no Delphi.
 *
 * O cálculo roda a cada cinco minutos (`CondoAdminKpiCron`), lendo **direto**
 * as tabelas do Delphi com `NOLOCK`, e grava no Redis um registro por
 * modulocker, mais um índice; a leitura só soma os registros do escopo de quem
 * pediu, sem SQL na requisição.
 *
 * Cada consulta varre os últimos sessenta dias uma vez e conta cada evento em
 * todas as janelas em que ele cai — os quatro períodos e o período anterior de
 * cada um, para a variação —, agrupando no próprio banco.
 *
 * As datas seguem o que o Delphi grava: a entrega é o `MLLOCACAO.DHINICIO`; a
 * retirada (estado 5), a coleta (13) e os cancelamentos 9 e 12 são o `DHFIM`;
 * o cancelamento 6 vem só do tablet, e fica com o `DHTRANSACAO`. O prazo é
 * `DHTRANSACAO + CAHTAVALIDITYMIN`, como na `ThreadTransactionExpire`.
 *
 * O dia e a hora são os de Brasília, e não os do servidor: as datas estão em
 * UTC, e uma entrega das 22h contaria no dia seguinte.
 */
@Injectable()
export class CondoAdminKpiService {

    private readonly logger = new Logger(CondoAdminKpiService.name);

    static readonly INDEX_KEY = 'ews027:condo-admin:kpi:index';
    static readonly MCM_KEY = 'ews027:condo-admin:kpi:mcm:';

    static readonly DAYS = 30;

    /** Brasília não tem horário de verão desde 2019. */
    private static readonly BRT_OFFSET_HOURS = -3;

    private static readonly OFFLINE_AFTER_MINUTES = 11;

    /** Estado da porta no equipamento com encomenda dentro: aguardando, em retirada, vencida. */
    static readonly OCCUPIED_BOX_STATUSES = [2, 3, 5];

    /** Quantos seriais por pedido ao ews005. */
    private static readonly STATUS_BATCH = 100;

    /** Quantos destinatários em cada ranking, por modulocker e período. */
    private static readonly TOP_RECIPIENTS = 10;

    /** Quantos modulockers montados entre uma pausa e outra do cálculo. */
    private static readonly CHUNK_SIZE = 25;

    /** A pausa entre os blocos, em ms: zero já devolve a vez ao event loop. */
    private static readonly CHUNK_DELAY_MS = 0;

    private static readonly PICKED_STATES = LEGACY_DELIVERY_STATUS.PICKED.states.join(', ');
    private static readonly IN_BOX_STATES = (Object.values(LEGACY_DELIVERY_STATUS) as Array<{ states: readonly number[]; inBox: boolean }>)
        .filter((status) => status.inBox)
        .flatMap((status) => [...status.states])
        .join(', ');

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        @InjectRedis()
        private readonly redis: Redis,
        private readonly statusCached: BusLegacyStatusCachedService,
    ) { }

    /** Recalcula e grava os indicadores de todos os modulockers. */
    async compute(): Promise<number> {

        const brt = `DATEADD(HOUR, ${CondoAdminKpiService.BRT_OFFSET_HOURS}, GETUTCDATE())`;

        const [clock] = await this.dataSource.query(`
            SELECT GETUTCDATE() now,
                   CONVERT(VARCHAR(10), CAST(${brt} AS DATE), 23) today,
                   DATEADD(HOUR, ${-CondoAdminKpiService.BRT_OFFSET_HOURS},
                       CAST(DATEADD(DAY, ${1 - CondoAdminKpiService.DAYS}, CAST(${brt} AS DATE)) AS DATETIME)) since
        `);

        const now = new Date(clock.now);
        const windows = this.windowsUntil(now);
        const oldest = new Date(Math.min(...windows.map((window) => window.since.getTime()), new Date(clock.since).getTime()));
        const days = this.daysUntil(clock.today);
        const hours = this.hoursUntil(now);

        const mcms = await this.dataSource.query(`
            SELECT M.IDMCM, LOWER(CONVERT(VARCHAR(36), M.UUIDMCM)) uuidMcm, M.SNMCM, M.DSMCM,
                   LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) uuidInstall, I.DSINSTALL, K.DTLASTKEEPALIVE,
                   CASE WHEN K.DTLASTKEEPALIVE IS NOT NULL
                         AND DATEDIFF(MINUTE, K.DTLASTKEEPALIVE, GETUTCDATE()) <= ${CondoAdminKpiService.OFFLINE_AFTER_MINUTES}
                        THEN 1 ELSE 0 END online
            FROM MLMCM M WITH(NOLOCK)
                JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = M.IDINSTALL )
                LEFT JOIN MLMCMKEEPALIVE K WITH(NOLOCK) ON ( K.IDMCM = M.IDMCM )
        `) ?? [];

        const deliveredDaily = await this.dataSource.query(`
            SELECT L.IDMCM idMcm, ${this.dayOf('L.DHINICIO')} day, COUNT(*) total
            FROM MLLOCACAO L WITH(NOLOCK)
            WHERE L.DHINICIO >= @0
            GROUP BY L.IDMCM, ${this.dayOf('L.DHINICIO')}
        `, [clock.since]) ?? [];

        const pickedDaily = await this.dataSource.query(`
            SELECT L.IDMCM idMcm, ${this.dayOf('L.DHFIM')} day, COUNT(*) total
            FROM MLLOCACAO L WITH(NOLOCK)
                JOIN MLTRANSACAO T WITH(NOLOCK) ON ( T.IDTRANSACAO = L.IDTRANSACAO )
            WHERE L.DHFIM >= @0 AND T.STTRANSACAO IN (${CondoAdminKpiService.PICKED_STATES})
            GROUP BY L.IDMCM, ${this.dayOf('L.DHFIM')}
        `, [clock.since]) ?? [];

        const hourStart = new Date(now.getTime() - 23 * 3_600_000);
        hourStart.setUTCMinutes(0, 0, 0);

        const deliveredHourly = await this.dataSource.query(`
            SELECT L.IDMCM idMcm, DATEDIFF(HOUR, @0, L.DHINICIO) slot, COUNT(*) total
            FROM MLLOCACAO L WITH(NOLOCK)
            WHERE L.DHINICIO >= @0
            GROUP BY L.IDMCM, DATEDIFF(HOUR, @0, L.DHINICIO)
        `, [hourStart]) ?? [];

        const pickedHourly = await this.dataSource.query(`
            SELECT L.IDMCM idMcm, DATEDIFF(HOUR, @0, L.DHFIM) slot, COUNT(*) total
            FROM MLLOCACAO L WITH(NOLOCK)
                JOIN MLTRANSACAO T WITH(NOLOCK) ON ( T.IDTRANSACAO = L.IDTRANSACAO )
            WHERE L.DHFIM >= @0 AND T.STTRANSACAO IN (${CondoAdminKpiService.PICKED_STATES})
            GROUP BY L.IDMCM, DATEDIFF(HOUR, @0, L.DHFIM)
        `, [hourStart]) ?? [];

        const backlog = await this.dataSource.query(`
            SELECT L.IDMCM idMcm, T.STTRANSACAO state,
                   CASE WHEN L.DHINICIO IS NULL THEN 0 ELSE 1 END deposited,
                   CASE WHEN DATEADD(MINUTE, M.CAHTAVALIDITYMIN, T.DHTRANSACAO) < GETUTCDATE() THEN 1 ELSE 0 END overdue,
                   ${this.binOf('DATEDIFF(HOUR, L.DHINICIO, GETUTCDATE())', BACKLOG_AGE_BINS)} ageBin,
                   COUNT(*) total
            FROM MLTRANSACAO T WITH(NOLOCK)
                CROSS APPLY (
                    SELECT TOP 1 L0.IDMCM, L0.DHINICIO
                    FROM MLLOCACAO L0 WITH(NOLOCK)
                    WHERE L0.IDTRANSACAO = T.IDTRANSACAO
                    ORDER BY L0.IDLOCACAO DESC
                ) L
                JOIN MLMCM M WITH(NOLOCK) ON ( M.IDMCM = L.IDMCM )
            WHERE T.STTRANSACAO IN (${CondoAdminKpiService.IN_BOX_STATES})
            GROUP BY L.IDMCM, T.STTRANSACAO,
                CASE WHEN L.DHINICIO IS NULL THEN 0 ELSE 1 END,
                CASE WHEN DATEADD(MINUTE, M.CAHTAVALIDITYMIN, T.DHTRANSACAO) < GETUTCDATE() THEN 1 ELSE 0 END,
                ${this.binOf('DATEDIFF(HOUR, L.DHINICIO, GETUTCDATE())', BACKLOG_AGE_BINS)}
        `) ?? [];

        const users = await this.dataSource.query(`
            SELECT X.IDMCM, X.withApp, COUNT(*) total
            FROM (
                SELECT DISTINCT MD.IDMCM, U.IDUSUARIO, CASE WHEN ISNULL(U.TOKEN, '') = '' THEN 0 ELSE 1 END withApp
                FROM MLUSUARIO U WITH(NOLOCK)
                    JOIN MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK)
                        ON ( GU.IDUSUARIO = U.IDUSUARIO AND ISNULL(GU.STUSUARIO, 0) <> 2 AND ISNULL(U.STUSUARIO, 0) <> 2 )
                    JOIN MLGRUPOUSUARIO GRUS WITH(NOLOCK) ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                    JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDUNIDADELOGICA = GRUS.IDUNIDADELOGICA )
                    JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMODULE = UL.IDMODULE )
            ) X
            GROUP BY X.IDMCM, X.withApp
        `) ?? [];

        const apps = await this.dataSource.query(`
            SELECT X.IDMCM, X.kind, X.value, COUNT(*) total
            FROM (
                SELECT DISTINCT MD.IDMCM, U.IDUSUARIO, V.kind, V.value
                FROM MLUSUARIO U WITH(NOLOCK)
                    JOIN MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK)
                        ON ( GU.IDUSUARIO = U.IDUSUARIO AND ISNULL(GU.STUSUARIO, 0) <> 2 AND ISNULL(U.STUSUARIO, 0) <> 2 )
                    JOIN MLGRUPOUSUARIO GRUS WITH(NOLOCK) ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                    JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDUNIDADELOGICA = GRUS.IDUNIDADELOGICA )
                    JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMODULE = UL.IDMODULE )
                    CROSS APPLY ( VALUES ('version', ISNULL(U.APPVERSION, '')), ('system', ISNULL(U.SYSTEMOP, '')) ) V(kind, value)
                WHERE ISNULL(U.TOKEN, '') <> ''
            ) X
            GROUP BY X.IDMCM, X.kind, X.value
        `) ?? [];

        const boxes = await this.dataSource.query(`
            SELECT MD.IDMCM, B.TAG, T.DESCRICAO size
            FROM MLBOX B WITH(NOLOCK)
                JOIN MLTAMANHOBOX T WITH(NOLOCK) ON ( T.IDTAMANHOBOX = B.IDTAMANHOBOX )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDUNIDADELOGICA = B.IDUNIDADELOGICA )
                JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMODULE = UL.IDMODULE )
            WHERE T.IDTAMANHOBOX <> 5
        `) ?? [];

        const periodRows = await this.byMcmPeriod(await this.periodRows(windows, oldest));

        const cached = await this.readStatusCache(mcms.map((mcm) => String(mcm.SNMCM ?? '')).filter(Boolean));

        const computedAt = new Date().toISOString();
        const index: Array<{ idMcm: number; modulockerId: string; condoId: string }> = [];
        const pipeline = this.redis.pipeline();

        const [deliveredOf, pickedOf, deliveredHourOf, pickedHourOf, backlogOf, usersOf, appsOf, boxesOf] =
            [deliveredDaily, pickedDaily, deliveredHourly, pickedHourly, backlog, users, apps, boxes]
                .map((rows) => this.byMcm(rows));

        for (const chunk of CondoAdminKpiService.chunksOf<any>(mcms,CondoAdminKpiService.CHUNK_SIZE)) {

            await CondoAdminKpiService.yieldEventLoop(CondoAdminKpiService.CHUNK_DELAY_MS);

            for (const mcm of chunk) {

                const idMcm = Number(mcm.IDMCM);
                const of = (rows: Map<number, any[]>) => rows.get(idMcm) ?? [];

                const mcmBoxes = of(boxesOf);
                const mcmBacklog = of(backlogOf);
                const deposited = mcmBacklog.filter((row) => Number(row.deposited) === 1);
                const withApp = Number(of(usersOf).find((row) => Number(row.withApp) === 1)?.total ?? 0);

                const kpi: ModulockerKpi = {
                    idMcm,
                    modulockerId: mcm.uuidMcm,
                    condoId: mcm.uuidInstall,
                    mlSN: mcm.SNMCM ?? '',
                    description: mcm.DSMCM ?? '',
                    condoDescription: mcm.DSINSTALL ?? '',
                    computedAt,
                    online: Number(mcm.online) === 1,
                    lastKeepAlive: mcm.DTLASTKEEPALIVE ? new Date(mcm.DTLASTKEEPALIVE).toISOString() : null,
                    activeUsers: withApp,
                    users: {
                        withApp,
                        withoutApp: Number(of(usersOf).find((row) => Number(row.withApp) === 0)?.total ?? 0),
                        appVersions: this.countBy(of(appsOf).filter((row) => row.kind === 'version')),
                        systems: this.countBy(of(appsOf).filter((row) => row.kind === 'system')),
                    },
                    days,
                    delivered: this.daily(days, of(deliveredOf)),
                    pickedUp: this.daily(days, of(pickedOf)),
                    hours,
                    deliveredByHour: this.slots(24, of(deliveredHourOf)),
                    pickedUpByHour: this.slots(24, of(pickedHourOf)),
                    openDeposited: this.byState(deposited),
                    openNotDeposited: this.byState(mcmBacklog.filter((row) => Number(row.deposited) === 0)),
                    backlog: {
                        overdue: deposited
                            .filter((row) => Number(row.overdue) === 1
                                && legacyDeliveryStatusOf(Number(row.state)) === 'WAITING_PICKUP')
                            .reduce((sum, row) => sum + Number(row.total), 0),
                        byAge: this.bins(BACKLOG_AGE_BINS.length + 1, deposited, 'ageBin'),
                    },
                    boxesBySize: this.count(mcmBoxes.map((box) => String(box.size ?? ''))),
                    occupancy: this.occupancy(cached.get(String(mcm.SNMCM ?? '')), mcmBoxes),
                    periods: this.periodsOf(idMcm, periodRows),
                };

                index.push({ idMcm, modulockerId: kpi.modulockerId, condoId: kpi.condoId });
                pipeline.set(`${CondoAdminKpiService.MCM_KEY}${idMcm}`, JSON.stringify(kpi));
            }
        }

        pipeline.set(CondoAdminKpiService.INDEX_KEY, JSON.stringify(index));
        await pipeline.exec();

        return index.length;
    }

    /**
     * Os registros do escopo. Filtro fora do escopo estreita até o vazio, como
     * no resto da gestão.
     *
     * @param scopedCondoIds `undefined` é ausência de escopo (backoffice).
     */
    async select(filter: CondoAdminKpiFilter, scopedCondoIds?: string[]): Promise<ModulockerKpi[]> {

        const index: Array<{ idMcm: number; modulockerId: string; condoId: string }> =
            JSON.parse((await this.redis.get(CondoAdminKpiService.INDEX_KEY)) ?? '[]');

        const scope = scopedCondoIds?.map((id) => String(id).toLowerCase());
        const condoId = filter?.condoId?.toLowerCase();
        const modulockerId = filter?.modulockerId?.toLowerCase();

        const selected = index.filter((item) =>
            (!scope || scope.includes(item.condoId))
            && (!condoId || item.condoId === condoId)
            && (!modulockerId || item.modulockerId === modulockerId));

        return selected.length
            ? (await this.redis.mget(...selected.map((item) => `${CondoAdminKpiService.MCM_KEY}${item.idMcm}`)))
                .filter(Boolean)
                .map((raw) => JSON.parse(raw))
            : [];
    }

    /** O painel: equipamentos, entregas, retiradas, encomendas na porta e ocupação. */
    async read(filter: CondoAdminKpiFilter, scopedCondoIds?: string[], period: KpiPeriod = KPI_DEFAULT_PERIOD) {

        const kpis = await this.select(filter, scopedCondoIds);

        return { period, ...this.summary(kpis, period) };
    }

    summary(kpis: ModulockerKpi[], period: KpiPeriod) {

        const days = kpis[0]?.days ?? [];
        const sumSeries = (pick: (kpi: ModulockerKpi) => number[], size: number) =>
            Array.from({ length: size }, (_, index) => kpis.reduce((sum, kpi) => sum + (pick(kpi)?.[index] ?? 0), 0));

        const delivered = sumSeries((kpi) => kpi.delivered, days.length);
        const pickedUp = sumSeries((kpi) => kpi.pickedUp, days.length);
        const lastDays = (series: number[], size: number) => series.slice(-size).reduce((sum, value) => sum + value, 0);

        const periods = kpis.map((kpi) => kpi.periods?.[period]).filter(Boolean);
        const thirty = kpis.map((kpi) => kpi.periods?.['30d']).filter(Boolean);
        const pickupCount = periods.reduce((sum, data) => sum + data.pickupCount, 0);
        const pickupMinutes = periods.reduce((sum, data) => sum + data.pickupMinutesSum, 0);

        const openDeposited = this.merge(kpis.map((kpi) => kpi.openDeposited));
        const openNotDeposited = this.merge(kpis.map((kpi) => kpi.openNotDeposited));
        const boxesBySize = this.merge(kpis.map((kpi) => kpi.boxesBySize));

        const withReading = kpis.filter((kpi) => kpi.occupancy);
        const occupancyByStatus = this.merge(withReading.map((kpi) => kpi.occupancy.byStatus));
        const occupancyBySize: Record<string, Record<string, number>> = {};
        for (const kpi of withReading)
            for (const [size, statuses] of Object.entries(kpi.occupancy.bySize))
                occupancyBySize[size] = this.merge([occupancyBySize[size] ?? {}, statuses]);

        const readBoxes = Object.values(occupancyByStatus).reduce((sum, value) => sum + value, 0);
        const occupied = CondoAdminKpiService.OCCUPIED_BOX_STATUSES
            .reduce((sum, status) => sum + (occupancyByStatus[status] ?? 0), 0);
        const readingDates = withReading.map((kpi) => kpi.occupancy.at).filter(Boolean).sort();
        const computedDates = kpis.map((kpi) => kpi.computedAt).sort();

        const total = (values: Record<string, number>) => Object.values(values).reduce((sum, value) => sum + value, 0);

        return {
            computedAt: computedDates[0] ?? null,
            modulockers: {
                total: kpis.length,
                online: kpis.filter((kpi) => kpi.online).length,
                offline: kpis.filter((kpi) => !kpi.online).length,
            },
            condos: new Set(kpis.map((kpi) => kpi.condoId)).size,
            activeUsers: kpis.reduce((sum, kpi) => sum + kpi.activeUsers, 0),
            deliveries: {
                today: lastDays(delivered, 1),
                last7Days: lastDays(delivered, 7),
                last30Days: lastDays(delivered, 30),
                inPeriod: periods.reduce((sum, data) => sum + data.current.delivered, 0),
            },
            pickups: {
                today: lastDays(pickedUp, 1),
                last7Days: lastDays(pickedUp, 7),
                last30Days: lastDays(pickedUp, 30),
                inPeriod: periods.reduce((sum, data) => sum + data.current.picked, 0),
                averageMinutes: pickupCount ? Math.round(pickupMinutes / pickupCount) : null,
            },
            series: days.map((day, index) => ({ day, deliveries: delivered[index], pickups: pickedUp[index] })),
            awaitingPickup: {
                total: total(openDeposited),
                expired: openDeposited['4'] ?? 0,
                byState: openDeposited,
            },
            notDeposited: {
                total: total(openNotDeposited),
                byState: openNotDeposited,
            },
            canceledLast30Days: thirty.reduce((sum, data) => sum + total(data.current.canceled), 0),
            canceledInPeriod: periods.reduce((sum, data) => sum + total(data.current.canceled), 0),
            boxes: {
                total: total(boxesBySize),
                bySize: boxesBySize,
            },
            occupancy: {
                modulockersWithReading: withReading.length,
                oldestReadingAt: readingDates[0] ?? null,
                newestReadingAt: readingDates[readingDates.length - 1] ?? null,
                boxesRead: readBoxes,
                occupied,
                rate: readBoxes ? Math.round((occupied / readBoxes) * 1000) / 1000 : null,
                byStatus: occupancyByStatus,
                bySize: occupancyBySize,
            },
            perModulocker: kpis.map((kpi) => ({
                modulockerId: kpi.modulockerId,
                condoId: kpi.condoId,
                mlSN: kpi.mlSN,
                description: kpi.description,
                condoDescription: kpi.condoDescription,
                online: kpi.online,
                lastKeepAlive: kpi.lastKeepAlive,
                awaitingPickup: total(kpi.openDeposited),
                occupancyAt: kpi.occupancy?.at ?? null,
            })),
        };
    }

    /** Entregues, retiradas, coletadas, canceladas, vencidas e porta aberta, com taxa e variação. */
    deliveries(kpis: ModulockerKpi[], period: KpiPeriod) {

        const periods = kpis.map((kpi) => kpi.periods?.[period]).filter(Boolean);
        const sum = (pick: (data: KpiPeriodData) => number) => periods.reduce((total, data) => total + pick(data), 0);
        const canceled = (which: 'current' | 'previous') => this.merge(periods.map((data) => data[which].canceled));
        const totalOf = (values: Record<string, number>) => Object.values(values).reduce((total, value) => total + value, 0);

        const current = {
            delivered: sum((data) => data.current.delivered),
            picked: sum((data) => data.current.picked),
            collected: sum((data) => data.current.collected),
            canceled: totalOf(canceled('current')),
        };
        const previous = {
            delivered: sum((data) => data.previous.delivered),
            picked: sum((data) => data.previous.picked),
            collected: sum((data) => data.previous.collected),
            canceled: totalOf(canceled('previous')),
        };

        const expiredNow = sum((data) => data.expiredNow);
        const doorOpenNow = sum((data) => data.doorOpenNow);
        const closed = current.picked + current.collected + current.canceled;
        const ratio = (value: number, of: number) => of ? Math.round((value / of) * 1000) / 1000 : null;
        const change = (now: number, before: number) => before ? Math.round(((now - before) / before) * 1000) / 1000 : null;

        // Retirada, coleta e cancelamento são fatias do que se encerrou no
        // período — o encerrado pode ter sido entregue antes dele. Vencida e
        // porta aberta são fatias do que foi entregue no período.
        return {
            period,
            computedAt: this.computedAt(kpis),
            delivered: current.delivered,
            closed,
            picked: { total: current.picked, rate: ratio(current.picked, closed) },
            collected: { total: current.collected, rate: ratio(current.collected, closed) },
            canceled: {
                total: current.canceled,
                rate: ratio(current.canceled, closed),
                byOrigin: this.labelCancel(canceled('current')),
            },
            expiredNow: { total: expiredNow, rate: ratio(expiredNow, current.delivered) },
            doorOpenNow: { total: doorOpenNow, rate: ratio(doorOpenNow, current.delivered) },
            previousPeriod: previous,
            change: {
                delivered: change(current.delivered, previous.delivered),
                picked: change(current.picked, previous.picked),
                collected: change(current.collected, previous.collected),
                canceled: change(current.canceled, previous.canceled),
            },
        };
    }

    /** Entregas e retiradas por hora (24h) ou por dia (demais períodos). */
    series(kpis: ModulockerKpi[], period: KpiPeriod) {

        if (period === '24h') {
            const hours = kpis[0]?.hours ?? [];
            return {
                period,
                computedAt: this.computedAt(kpis),
                granularity: 'hour',
                points: hours.map((hour, index) => ({
                    at: hour,
                    deliveries: kpis.reduce((sum, kpi) => sum + (kpi.deliveredByHour?.[index] ?? 0), 0),
                    pickups: kpis.reduce((sum, kpi) => sum + (kpi.pickedUpByHour?.[index] ?? 0), 0),
                })),
            };
        }

        const size = KPI_PERIODS[period] / 24;
        const days = (kpis[0]?.days ?? []).slice(-size);
        const offset = (kpis[0]?.days ?? []).length - days.length;

        return {
            period,
            computedAt: this.computedAt(kpis),
            granularity: 'day',
            points: days.map((day, index) => ({
                at: day,
                deliveries: kpis.reduce((sum, kpi) => sum + (kpi.delivered?.[offset + index] ?? 0), 0),
                pickups: kpis.reduce((sum, kpi) => sum + (kpi.pickedUp?.[offset + index] ?? 0), 0),
            })),
        };
    }

    /**
     * O tempo entre a entrega na porta e a retirada. Média exata; mediana e p90
     * pelas faixas — o valor é o limite superior da faixa em que caem.
     */
    pickupTime(kpis: ModulockerKpi[], period: KpiPeriod) {

        const periods = kpis.map((kpi) => kpi.periods?.[period]).filter(Boolean);
        const count = periods.reduce((sum, data) => sum + data.pickupCount, 0);
        const minutes = periods.reduce((sum, data) => sum + data.pickupMinutesSum, 0);
        const histogram = Array.from({ length: PICKUP_BINS.length + 1 }, (_, index) =>
            periods.reduce((sum, data) => sum + (data.pickupHistogram?.[index] ?? 0), 0));

        return {
            period,
            computedAt: this.computedAt(kpis),
            count,
            averageMinutes: count ? Math.round(minutes / count) : null,
            medianMinutesUpTo: this.percentile(histogram, count, 0.5),
            p90MinutesUpTo: this.percentile(histogram, count, 0.9),
            bins: histogram.map((total, index) => ({
                fromMinutes: index === 0 ? 0 : PICKUP_BINS[index - 1],
                toMinutes: PICKUP_BINS[index] ?? null,
                total,
            })),
        };
    }

    /** Entregas e retiradas por dia da semana e hora, no horário de Brasília. */
    heatmap(kpis: ModulockerKpi[], period: KpiPeriod) {

        const periods = kpis.map((kpi) => kpi.periods?.[period]).filter(Boolean);
        const deliveries = this.merge(periods.map((data) => data.heatmap.deliveries));
        const pickups = this.merge(periods.map((data) => data.heatmap.pickups));
        const weekdays = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];

        return {
            period,
            computedAt: this.computedAt(kpis),
            cells: weekdays.flatMap((weekday, day) => Array.from({ length: 24 }, (_, hour) => ({
                weekday,
                hour,
                deliveries: deliveries[`${day}-${hour}`] ?? 0,
                pickups: pickups[`${day}-${hour}`] ?? 0,
            }))),
        };
    }

    /** As encomendas na porta agora, pelo estado e pela idade. */
    backlog(kpis: ModulockerKpi[]) {

        const byState = this.merge(kpis.map((kpi) => kpi.openDeposited));
        const byStatus: Record<string, number> = {};

        for (const [state, total] of Object.entries(byState)) {
            const key = legacyDeliveryStatusOf(Number(state));
            if (key) byStatus[key] = (byStatus[key] ?? 0) + total;
        }

        const byAge = Array.from({ length: BACKLOG_AGE_BINS.length + 1 }, (_, index) =>
            kpis.reduce((sum, kpi) => sum + (kpi.backlog?.byAge?.[index] ?? 0), 0));

        return {
            computedAt: this.computedAt(kpis),
            total: Object.values(byState).reduce((sum, value) => sum + value, 0),
            overdue: kpis.reduce((sum, kpi) => sum + (kpi.backlog?.overdue ?? 0), 0),
            byStatus: Object.entries(byStatus).map(([code, total]) => ({
                code,
                label: LEGACY_DELIVERY_STATUS[code as LegacyDeliveryStatusKey].label,
                total,
            })),
            byState,
            byAge: byAge.map((total, index) => ({
                fromHours: index === 0 ? 0 : BACKLOG_AGE_BINS[index - 1],
                toHours: BACKLOG_AGE_BINS[index] ?? null,
                total,
            })),
            perModulocker: kpis.map((kpi) => ({
                modulockerId: kpi.modulockerId,
                mlSN: kpi.mlSN,
                description: kpi.description,
                total: Object.values(kpi.openDeposited ?? {}).reduce((sum, value) => sum + value, 0),
                overdue: kpi.backlog?.overdue ?? 0,
            })),
        };
    }

    /** Portas: quantas, por tamanho, quanto giraram no período e quantas ficaram paradas. */
    boxes(kpis: ModulockerKpi[], period: KpiPeriod) {

        const periods = kpis.map((kpi) => kpi.periods?.[period]).filter(Boolean);
        const bySize = this.merge(kpis.map((kpi) => kpi.boxesBySize));
        const total = Object.values(bySize).reduce((sum, value) => sum + value, 0);
        const deliveredBySize = this.merge(periods.map((data) => data.deliveredBySize));
        const used = periods.reduce((sum, data) => sum + data.boxesUsed, 0);
        const delivered = periods.reduce((sum, data) => sum + data.current.delivered, 0);
        const summary = this.summary(kpis, period);

        return {
            period,
            computedAt: this.computedAt(kpis),
            total,
            bySize: Object.entries(bySize).map(([size, boxes]) => ({
                size,
                boxes,
                delivered: deliveredBySize[size] ?? 0,
                turnover: boxes ? Math.round(((deliveredBySize[size] ?? 0) / boxes) * 100) / 100 : null,
            })),
            used,
            unused: Math.max(0, total - used),
            turnover: total ? Math.round((delivered / total) * 100) / 100 : null,
            occupancy: summary.occupancy,
        };
    }

    /** Volume e tempo de retirada por entregador e por forma de entrega. */
    carriers(kpis: ModulockerKpi[], period: KpiPeriod) {

        const merged = new Map<string, { carrier: number; deliveryMode: number; delivered: number; picked: number; pickupMinutesSum: number; pickupCount: number }>();

        for (const data of kpis.map((kpi) => kpi.periods?.[period]).filter(Boolean))
            for (const row of data.carriers) {
                const key = `${row.carrier}-${row.deliveryMode}`;
                const current = merged.get(key) ?? { carrier: row.carrier, deliveryMode: row.deliveryMode, delivered: 0, picked: 0, pickupMinutesSum: 0, pickupCount: 0 };
                current.delivered += row.delivered;
                current.picked += row.picked;
                current.pickupMinutesSum += row.pickupMinutesSum;
                current.pickupCount += row.pickupCount;
                merged.set(key, current);
            }

        const rows = [...merged.values()];
        const byMode = (mode: number) => rows.filter((row) => row.deliveryMode === mode);

        return {
            period,
            computedAt: this.computedAt(kpis),
            byCarrier: rows
                .sort((a, b) => b.delivered - a.delivered)
                .map((row) => ({
                    carrier: row.carrier,
                    deliveryMode: { code: row.deliveryMode, label: LEGACY_DELIVERY_MODE_LABELS[String(row.deliveryMode)] ?? null },
                    delivered: row.delivered,
                    picked: row.picked,
                    averagePickupMinutes: row.pickupCount ? Math.round(row.pickupMinutesSum / row.pickupCount) : null,
                })),
            byDeliveryMode: Object.keys(LEGACY_DELIVERY_MODE_LABELS).map((mode) => {
                const of = byMode(Number(mode));
                const count = of.reduce((sum, row) => sum + row.pickupCount, 0);
                return {
                    code: Number(mode),
                    label: LEGACY_DELIVERY_MODE_LABELS[mode],
                    delivered: of.reduce((sum, row) => sum + row.delivered, 0),
                    picked: of.reduce((sum, row) => sum + row.picked, 0),
                    averagePickupMinutes: count ? Math.round(of.reduce((sum, row) => sum + row.pickupMinutesSum, 0) / count) : null,
                };
            }),
        };
    }

    /** As unidades: as que mais recebem, as que mais deixam vencer e as mais lentas para retirar. */
    units(kpis: ModulockerKpi[], period: KpiPeriod) {

        const periods = kpis.map((kpi) => kpi.periods?.[period]).filter(Boolean);
        const view = (recipient: KpiRecipient) => ({
            name: recipient.name,
            unit: recipient.unit,
            delivered: recipient.delivered,
            expiredNow: recipient.expiredNow,
            averagePickupMinutes: recipient.pickupCount
                ? Math.round(recipient.pickupMinutesSum / recipient.pickupCount)
                : null,
        });
        const top = (pick: (data: KpiPeriodData) => KpiRecipient[], sort: (a: KpiRecipient, b: KpiRecipient) => number) =>
            periods.flatMap(pick).sort(sort).slice(0, CondoAdminKpiService.TOP_RECIPIENTS).map(view);
        const average = (recipient: KpiRecipient) => recipient.pickupCount ? recipient.pickupMinutesSum / recipient.pickupCount : 0;

        return {
            period,
            computedAt: this.computedAt(kpis),
            recipients: periods.reduce((sum, data) => sum + data.recipients, 0),
            byVolume: top((data) => data.topRecipients.byVolume, (a, b) => b.delivered - a.delivered),
            byExpired: top((data) => data.topRecipients.byExpired, (a, b) => b.expiredNow - a.expiredNow),
            bySlowest: top((data) => data.topRecipients.bySlowest, (a, b) => average(b) - average(a)),
        };
    }

    /** Moradores: com app, sem app, ativações no período, versão do app e sistema. */
    users(kpis: ModulockerKpi[], period: KpiPeriod) {

        return {
            period,
            computedAt: this.computedAt(kpis),
            withApp: kpis.reduce((sum, kpi) => sum + (kpi.users?.withApp ?? 0), 0),
            withoutApp: kpis.reduce((sum, kpi) => sum + (kpi.users?.withoutApp ?? 0), 0),
            activations: kpis.reduce((sum, kpi) => sum + (kpi.periods?.[period]?.activations ?? 0), 0),
            appVersions: this.merge(kpis.map((kpi) => kpi.users?.appVersions ?? {})),
            systems: this.merge(kpis.map((kpi) => kpi.users?.systems ?? {})),
        };
    }

    /** Equipamentos: online, último keep-alive e os comandos da fila que falharam no período. */
    equipment(kpis: ModulockerKpi[], period: KpiPeriod) {

        const queue = (kpi: ModulockerKpi) => kpi.periods?.[period]?.queue ?? { total: 0, failed: 0 };
        const total = kpis.reduce((sum, kpi) => sum + queue(kpi).total, 0);
        const failed = kpis.reduce((sum, kpi) => sum + queue(kpi).failed, 0);

        return {
            period,
            computedAt: this.computedAt(kpis),
            modulockers: {
                total: kpis.length,
                online: kpis.filter((kpi) => kpi.online).length,
                offline: kpis.filter((kpi) => !kpi.online).length,
            },
            queue: { total, failed, failureRate: total ? Math.round((failed / total) * 1000) / 1000 : null },
            perModulocker: kpis.map((kpi) => ({
                modulockerId: kpi.modulockerId,
                condoId: kpi.condoId,
                mlSN: kpi.mlSN,
                description: kpi.description,
                condoDescription: kpi.condoDescription,
                online: kpi.online,
                lastKeepAlive: kpi.lastKeepAlive,
                queue: queue(kpi),
            })),
        };
    }

    /**
     * As agregações por período, todas sobre a mesma varredura de sessenta dias.
     *
     * `P` é a lista de janelas — cada período e o anterior a ele — e cada
     * evento conta em todas as janelas em que cai. O agrupamento é no banco: o
     * que viaja são as somas por modulocker e janela, e não as encomendas.
     */
    private async periodRows(windows: KpiWindow[], oldest: Date) {

        const params: unknown[] = [oldest];
        const values = windows.map((window) => {
            params.push(window.since, window.until);
            return `('${window.period}', ${window.previous}, @${params.length - 2}, @${params.length - 1})`;
        }).join(', ');
        const current = windows.filter((window) => window.previous === 0);
        const currentValues = current.map((window) => {
            const since = params.indexOf(window.since);
            const until = params.indexOf(window.until);
            return `('${window.period}', 0, @${since}, @${until})`;
        }).join(', ');

        const P = `CROSS JOIN ( VALUES ${values} ) P(period, previous, since, until)`;
        const PC = `CROSS JOIN ( VALUES ${currentValues} ) P(period, previous, since, until)`;
        const brt = (column: string) => `DATEADD(HOUR, ${CondoAdminKpiService.BRT_OFFSET_HOURS}, ${column})`;
        const weekday = (column: string) => `(DATEDIFF(DAY, '19000101', ${brt(column)}) % 7)`;
        const minutes = 'DATEDIFF(MINUTE, L.DHINICIO, L.DHFIM)';

        /** A entrega na porta, com a encomenda e a porta dela. */
        const deposits = `
            FROM MLLOCACAO L WITH(NOLOCK)
                JOIN MLTRANSACAO T WITH(NOLOCK) ON ( T.IDTRANSACAO = L.IDTRANSACAO )
                LEFT JOIN MLBOX B WITH(NOLOCK) ON ( B.IDBOX = L.IDBOX )
                LEFT JOIN MLTAMANHOBOX TB WITH(NOLOCK) ON ( TB.IDTAMANHOBOX = B.IDTAMANHOBOX )
            ${P}
            WHERE L.DHINICIO >= @0 AND L.DHINICIO >= P.since AND L.DHINICIO < P.until`;

        /** O encerramento: retirada, coleta e cancelamentos com `DHFIM`, e o 6 pelo `DHTRANSACAO`. */
        const closures = `
            FROM (
                SELECT L.IDMCM, T.STTRANSACAO, L.DHFIM closedAt, L.DHINICIO, L.DHFIM, T.ENTREGADOR, T.DELIVERYMODE
                FROM MLLOCACAO L WITH(NOLOCK)
                    JOIN MLTRANSACAO T WITH(NOLOCK) ON ( T.IDTRANSACAO = L.IDTRANSACAO )
                WHERE L.DHFIM >= @0 AND T.STTRANSACAO IN (2, 5, 9, 12, 13)
                UNION ALL
                SELECT L.IDMCM, T.STTRANSACAO, T.DHTRANSACAO closedAt, L.DHINICIO, L.DHFIM, T.ENTREGADOR, T.DELIVERYMODE
                FROM MLTRANSACAO T WITH(NOLOCK)
                    CROSS APPLY (
                        SELECT TOP 1 L0.IDMCM, L0.DHINICIO, L0.DHFIM
                        FROM MLLOCACAO L0 WITH(NOLOCK)
                        WHERE L0.IDTRANSACAO = T.IDTRANSACAO
                        ORDER BY L0.IDLOCACAO DESC
                    ) L
                WHERE T.STTRANSACAO = 6 AND T.DHTRANSACAO >= @0
            ) L
            ${P}
            WHERE L.closedAt >= P.since AND L.closedAt < P.until`;

        const delivered = await this.dataSource.query(`
            SELECT L.IDMCM idMcm, P.period, P.previous, COUNT(*) total,
                   SUM(CASE WHEN T.STTRANSACAO IN (3, 4) THEN 1 ELSE 0 END) expiredNow,
                   SUM(CASE WHEN T.STTRANSACAO IN (7, 8) THEN 1 ELSE 0 END) doorOpenNow,
                   COUNT(DISTINCT L.IDBOX) boxesUsed,
                   COUNT(DISTINCT T.IDUSUARIODEST) recipients
            ${deposits}
            GROUP BY L.IDMCM, P.period, P.previous
        `, params) ?? [];

        const bySize = await this.dataSource.query(`
            SELECT L.IDMCM idMcm, P.period, ISNULL(TB.DESCRICAO, '') size, COUNT(*) total
            ${deposits} AND P.previous = 0
            GROUP BY L.IDMCM, P.period, ISNULL(TB.DESCRICAO, '')
        `, params) ?? [];

        const depositHeat = await this.dataSource.query(`
            SELECT L.IDMCM idMcm, P.period, ${weekday('L.DHINICIO')} weekday, DATEPART(HOUR, ${brt('L.DHINICIO')}) hour, COUNT(*) total
            ${deposits} AND P.previous = 0
            GROUP BY L.IDMCM, P.period, ${weekday('L.DHINICIO')}, DATEPART(HOUR, ${brt('L.DHINICIO')})
        `, params) ?? [];

        const depositCarriers = await this.dataSource.query(`
            SELECT L.IDMCM idMcm, P.period, ISNULL(T.ENTREGADOR, 0) carrier, ISNULL(T.DELIVERYMODE, 0) deliveryMode, COUNT(*) total
            ${deposits} AND P.previous = 0
            GROUP BY L.IDMCM, P.period, ISNULL(T.ENTREGADOR, 0), ISNULL(T.DELIVERYMODE, 0)
        `, params) ?? [];

        const closed = await this.dataSource.query(`
            SELECT L.IDMCM idMcm, P.period, P.previous, L.STTRANSACAO state, COUNT(*) total
            ${closures}
            GROUP BY L.IDMCM, P.period, P.previous, L.STTRANSACAO
        `, params) ?? [];

        const pickups = `${closures} AND P.previous = 0 AND L.STTRANSACAO IN (${CondoAdminKpiService.PICKED_STATES}) AND L.DHINICIO IS NOT NULL`;

        const pickupBins = await this.dataSource.query(`
            SELECT L.IDMCM idMcm, P.period, ${this.binOf(minutes, PICKUP_BINS)} bin,
                   COUNT(*) total, SUM(CAST(${minutes} AS BIGINT)) minutes
            ${pickups}
            GROUP BY L.IDMCM, P.period, ${this.binOf(minutes, PICKUP_BINS)}
        `, params) ?? [];

        const pickupHeat = await this.dataSource.query(`
            SELECT L.IDMCM idMcm, P.period, ${weekday('L.DHFIM')} weekday, DATEPART(HOUR, ${brt('L.DHFIM')}) hour, COUNT(*) total
            ${pickups}
            GROUP BY L.IDMCM, P.period, ${weekday('L.DHFIM')}, DATEPART(HOUR, ${brt('L.DHFIM')})
        `, params) ?? [];

        const pickupCarriers = await this.dataSource.query(`
            SELECT L.IDMCM idMcm, P.period, ISNULL(L.ENTREGADOR, 0) carrier, ISNULL(L.DELIVERYMODE, 0) deliveryMode,
                   COUNT(*) total, SUM(CAST(${minutes} AS BIGINT)) minutes
            ${pickups}
            GROUP BY L.IDMCM, P.period, ISNULL(L.ENTREGADOR, 0), ISNULL(L.DELIVERYMODE, 0)
        `, params) ?? [];

        const recipients = await this.dataSource.query(`
            WITH R AS (
                SELECT L.IDMCM idMcm, P.period, T.IDUSUARIODEST idUsuario,
                       COUNT(*) delivered,
                       SUM(CASE WHEN T.STTRANSACAO IN (3, 4) THEN 1 ELSE 0 END) expiredNow,
                       SUM(CASE WHEN T.STTRANSACAO IN (${CondoAdminKpiService.PICKED_STATES}) AND L.DHFIM IS NOT NULL
                                THEN CAST(${minutes} AS BIGINT) ELSE 0 END) pickupMinutesSum,
                       SUM(CASE WHEN T.STTRANSACAO IN (${CondoAdminKpiService.PICKED_STATES}) AND L.DHFIM IS NOT NULL
                                THEN 1 ELSE 0 END) pickupCount
                FROM MLLOCACAO L WITH(NOLOCK)
                    JOIN MLTRANSACAO T WITH(NOLOCK) ON ( T.IDTRANSACAO = L.IDTRANSACAO )
                ${PC}
                WHERE L.DHINICIO >= @0 AND L.DHINICIO >= P.since AND L.DHINICIO < P.until
                GROUP BY L.IDMCM, P.period, T.IDUSUARIODEST
            ), RANKED AS (
                SELECT R.*,
                       ROW_NUMBER() OVER (PARTITION BY R.idMcm, R.period ORDER BY R.delivered DESC, R.idUsuario) byVolume,
                       ROW_NUMBER() OVER (PARTITION BY R.idMcm, R.period ORDER BY R.expiredNow DESC, R.idUsuario) byExpired,
                       ROW_NUMBER() OVER (PARTITION BY R.idMcm, R.period
                           ORDER BY CASE WHEN R.pickupCount > 0 THEN R.pickupMinutesSum * 1.0 / R.pickupCount ELSE 0 END DESC, R.idUsuario) bySlowest
                FROM R
            )
            SELECT RANKED.*, U.NMUSUARIO name,
                   (SELECT STRING_AGG(CONVERT(VARCHAR(MAX), UPPER(TC.DSCOMPLEMENTO) + ' ' + UPPER(C.VLCOMPLEMENTO)), ' ')
                           WITHIN GROUP (ORDER BY C.ORDEM)
                    FROM MLUSUARIO_MLENDERECO UE WITH(NOLOCK)
                        JOIN MLCOMPLEMENTO C WITH(NOLOCK) ON ( C.IDENDERECO = UE.IDENDERECO )
                        JOIN MLTIPOCOMPLEMENTO TC WITH(NOLOCK) ON ( TC.IDTIPOCOMPLEMENTO = C.IDTIPOCOMPLEMENTO )
                    WHERE UE.IDUSUARIO = RANKED.idUsuario AND UE.IDMCM = RANKED.idMcm) unit
            FROM RANKED
                LEFT JOIN MLUSUARIO U WITH(NOLOCK) ON ( U.IDUSUARIO = RANKED.idUsuario )
            WHERE RANKED.byVolume <= ${CondoAdminKpiService.TOP_RECIPIENTS}
               OR ( RANKED.byExpired <= ${CondoAdminKpiService.TOP_RECIPIENTS} AND RANKED.expiredNow > 0 )
               OR ( RANKED.bySlowest <= ${CondoAdminKpiService.TOP_RECIPIENTS} AND RANKED.pickupCount > 0 )
        `, params) ?? [];

        const activations = await this.dataSource.query(`
            SELECT X.IDMCM idMcm, P.period, COUNT(*) total
            FROM (
                SELECT DISTINCT MD.IDMCM, U.IDUSUARIO, U.DTATIVACAO
                FROM MLUSUARIO U WITH(NOLOCK)
                    JOIN MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK)
                        ON ( GU.IDUSUARIO = U.IDUSUARIO AND ISNULL(GU.STUSUARIO, 0) <> 2 )
                    JOIN MLGRUPOUSUARIO GRUS WITH(NOLOCK) ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                    JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDUNIDADELOGICA = GRUS.IDUNIDADELOGICA )
                    JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMODULE = UL.IDMODULE )
                WHERE U.DTATIVACAO >= @0
            ) X
            ${PC}
            WHERE X.DTATIVACAO >= P.since AND X.DTATIVACAO < P.until
            GROUP BY X.IDMCM, P.period
        `, params) ?? [];

        const queueFloor = await this.queueFloor(oldest);

        const queue = queueFloor === null ? [] : await this.dataSource.query(`
            SELECT Q.IDMCM idMcm, P.period, COUNT(*) total, SUM(CASE WHEN Q.STCMD = 8 THEN 1 ELSE 0 END) failed
            FROM MLQUEUECMD Q WITH(NOLOCK)
            ${PC}
            WHERE Q.IDQUEUECMD >= ${Number(queueFloor)} AND Q.DTCMD >= P.since AND Q.DTCMD < P.until
            GROUP BY Q.IDMCM, P.period
        `, params) ?? [];

        return {
            delivered, bySize, depositHeat, depositCarriers, closed, pickupBins, pickupHeat,
            pickupCarriers, recipients, activations, queue,
        };
    }

    /** O primeiro `IDQUEUECMD` a partir da data, por busca binária na chave: a fila não tem índice por data. */
    private async queueFloor(since: Date): Promise<number | null> {

        const [bounds] = await this.dataSource.query(`
            SELECT MIN(IDQUEUECMD) low, MAX(IDQUEUECMD) high FROM MLQUEUECMD WITH(NOLOCK)
        `) ?? [];

        if (!bounds?.high) return null;

        let low = Number(bounds.low);
        let high = Number(bounds.high);

        while (low < high) {

            const middle = Math.floor((low + high) / 2);
            const [probe] = await this.dataSource.query(`
                SELECT TOP 1 IDQUEUECMD id, DTCMD at FROM MLQUEUECMD WITH(NOLOCK)
                WHERE IDQUEUECMD >= @0 ORDER BY IDQUEUECMD
            `, [middle]) ?? [];

            if (probe?.at && new Date(probe.at) >= since) high = Number(probe.id);
            else low = Math.max(middle + 1, Number(probe?.id ?? middle) + 1);
        }

        return low;
    }

    private periodsOf(idMcm: number, rows: PeriodRowsIndex): Record<KpiPeriod, KpiPeriodData> {

        const periods = {} as Record<KpiPeriod, KpiPeriodData>;

        for (const period of Object.keys(KPI_PERIODS) as KpiPeriod[]) {

            const of = (list: Map<number, Map<string, any[]>>) => list.get(idMcm)?.get(period) ?? [];
            const counts = (previous: number): KpiPeriodCounts => {
                const closed = of(rows.closed).filter((row) => Number(row.previous) === previous);
                const sumStates = (states: number[]) => closed
                    .filter((row) => states.includes(Number(row.state)))
                    .reduce((sum, row) => sum + Number(row.total), 0);
                return {
                    delivered: Number(of(rows.delivered).find((row) => Number(row.previous) === previous)?.total ?? 0),
                    picked: sumStates([2, 5]),
                    collected: sumStates([13]),
                    canceled: this.merge(closed
                        .filter((row) => [6, 9, 12].includes(Number(row.state)))
                        .map((row) => ({ [String(Number(row.state))]: Number(row.total) }))),
                };
            };

            const delivered = of(rows.delivered).find((row) => Number(row.previous) === 0);
            const bins = of(rows.pickupBins);
            const recipients = of(rows.recipients).map((row) => ({
                idUsuario: Number(row.idUsuario),
                name: row.name ?? '',
                unit: row.unit ?? '',
                delivered: Number(row.delivered),
                expiredNow: Number(row.expiredNow),
                pickupMinutesSum: Number(row.pickupMinutesSum),
                pickupCount: Number(row.pickupCount),
                ranks: { byVolume: Number(row.byVolume), byExpired: Number(row.byExpired), bySlowest: Number(row.bySlowest) },
            }));
            const ranked = (key: 'byVolume' | 'byExpired' | 'bySlowest', keep: (recipient: typeof recipients[number]) => boolean) =>
                recipients
                    .filter((recipient) => recipient.ranks[key] <= CondoAdminKpiService.TOP_RECIPIENTS && keep(recipient))
                    .sort((a, b) => a.ranks[key] - b.ranks[key])
                    .map(({ ranks: _, ...recipient }) => recipient);

            const carriers = new Map<string, KpiPeriodData['carriers'][number]>();
            const carrierOf = (row: any) => {
                const key = `${Number(row.carrier)}-${Number(row.deliveryMode)}`;
                if (!carriers.has(key))
                    carriers.set(key, { carrier: Number(row.carrier), deliveryMode: Number(row.deliveryMode), delivered: 0, picked: 0, pickupMinutesSum: 0, pickupCount: 0 });
                return carriers.get(key);
            };
            for (const row of of(rows.depositCarriers)) carrierOf(row).delivered += Number(row.total);
            for (const row of of(rows.pickupCarriers)) {
                const carrier = carrierOf(row);
                carrier.picked += Number(row.total);
                carrier.pickupCount += Number(row.total);
                carrier.pickupMinutesSum += Number(row.minutes ?? 0);
            }

            const queue = of(rows.queue)[0];

            periods[period] = {
                current: counts(0),
                previous: counts(1),
                expiredNow: Number(delivered?.expiredNow ?? 0),
                doorOpenNow: Number(delivered?.doorOpenNow ?? 0),
                pickupMinutesSum: bins.reduce((sum, row) => sum + Number(row.minutes ?? 0), 0),
                pickupCount: bins.reduce((sum, row) => sum + Number(row.total), 0),
                pickupHistogram: this.bins(PICKUP_BINS.length + 1, bins, 'bin'),
                heatmap: {
                    deliveries: this.cells(of(rows.depositHeat)),
                    pickups: this.cells(of(rows.pickupHeat)),
                },
                deliveredBySize: this.merge(of(rows.bySize).map((row) => ({ [String(row.size ?? '')]: Number(row.total) }))),
                boxesUsed: Number(delivered?.boxesUsed ?? 0),
                recipients: Number(delivered?.recipients ?? 0),
                carriers: [...carriers.values()],
                topRecipients: {
                    byVolume: ranked('byVolume', () => true),
                    byExpired: ranked('byExpired', (recipient) => recipient.expiredNow > 0),
                    bySlowest: ranked('bySlowest', (recipient) => recipient.pickupCount > 0),
                },
                queue: { total: Number(queue?.total ?? 0), failed: Number(queue?.failed ?? 0) },
                activations: Number(of(rows.activations)[0]?.total ?? 0),
            };
        }

        return periods;
    }

    /** As janelas de cada período e do período anterior, contadas a partir de agora. */
    private windowsUntil(now: Date): KpiWindow[] {

        const until = new Date(now.getTime() + 60_000);

        return (Object.entries(KPI_PERIODS) as Array<[KpiPeriod, number]>).flatMap(([period, hours]) => {
            const since = new Date(now.getTime() - hours * 3_600_000);
            const before = new Date(now.getTime() - 2 * hours * 3_600_000);
            return [
                { period, previous: 0 as const, since, until },
                { period, previous: 1 as const, since: before, until: since },
            ];
        });
    }

    /** A faixa em que o valor cai: `0` até o primeiro limite, e assim por diante. */
    private binOf(expression: string, limits: readonly number[]): string {

        return `CASE ${limits.map((limit, index) => `WHEN ${expression} < ${limit} THEN ${index}`).join(' ')} ELSE ${limits.length} END`;
    }

    private dayOf(column: string): string {

        return `CONVERT(VARCHAR(10), CAST(DATEADD(HOUR, ${CondoAdminKpiService.BRT_OFFSET_HOURS}, ${column}) AS DATE), 23)`;
    }

    private percentile(histogram: number[], count: number, fraction: number): number | null {

        if (!count) return null;

        let seen = 0;

        for (let index = 0; index < histogram.length; index++) {
            seen += histogram[index];
            if (seen >= count * fraction) return PICKUP_BINS[index] ?? null;
        }

        return null;
    }

    private labelCancel(canceled: Record<string, number>) {

        const origins: Record<string, string> = {
            '6': 'Pelo equipamento',
            '9': 'Pelo síndico no app',
            '12': 'Pelo backoffice',
        };

        return Object.entries(origins).map(([state, label]) => ({
            state: Number(state),
            label,
            total: canceled[state] ?? 0,
        }));
    }

    private computedAt(kpis: ModulockerKpi[]): string | null {

        return kpis.map((kpi) => kpi.computedAt).sort()[0] ?? null;
    }

    /** O status do equipamento é por porta (`tag`); o tamanho vem do `MLBOX` de mesma `TAG`. */
    private occupancy(
        cached: { at: string | null; status: Record<string, any> | null } | undefined,
        boxes: Array<{ TAG: number; size: string }>,
    ): ModulockerKpi['occupancy'] {

        const bridges = cached?.status?.results?.bridges;

        if (!Array.isArray(bridges)) return null;

        const sizeOf = new Map(boxes.map((box) => [Number(box.TAG), String(box.size ?? '')]));
        const byStatus: Record<string, number> = {};
        const bySize: Record<string, Record<string, number>> = {};

        for (const bridge of bridges)
            for (const box of Array.isArray(bridge?.boxes) ? bridge.boxes : []) {

                const size = sizeOf.get(Number(box?.tag));
                if (size === undefined) continue;

                const status = String(Number(box?.status));
                byStatus[status] = (byStatus[status] ?? 0) + 1;
                bySize[size] = bySize[size] ?? {};
                bySize[size][status] = (bySize[size][status] ?? 0) + 1;
            }

        return { at: cached.at ?? null, byStatus, bySize };
    }

    /**
     * Em lotes: o ews005 lê do Redis, sem ir aos equipamentos, mas o parque
     * inteiro num pedido só estouraria o prazo do bus.
     */
    private async readStatusCache(serials: string[]) {

        const cached = new Map<string, { at: string | null; status: Record<string, any> | null }>();

        for (let start = 0; start < serials.length; start += CondoAdminKpiService.STATUS_BATCH) {

            const items = await this.statusCached.read(serials.slice(start, start + CondoAdminKpiService.STATUS_BATCH));

            for (const item of items) cached.set(item.serialNumber, { at: item.at, status: item.status });
        }

        if (serials.length && !cached.size)
            this.logger.warn(`Sem status em cache no ews005 para ${serials.length} modulocker(s): a ocupação fica ausente`);

        return cached;
    }

    private daysUntil(today: string): string[] {

        const last = new Date(`${today}T00:00:00Z`);

        return Array.from({ length: CondoAdminKpiService.DAYS }, (_, index) => {
            const day = new Date(last);
            day.setUTCDate(last.getUTCDate() - (CondoAdminKpiService.DAYS - 1 - index));
            return day.toISOString().slice(0, 10);
        });
    }

    /** As 24 últimas horas cheias, em UTC, a mais antiga primeiro. */
    private hoursUntil(now: Date): string[] {

        const start = new Date(now.getTime() - 23 * 3_600_000);
        start.setUTCMinutes(0, 0, 0);

        return Array.from({ length: 24 }, (_, index) => new Date(start.getTime() + index * 3_600_000).toISOString());
    }

    private daily(days: string[], rows: Array<{ day: string; total: number }>): number[] {

        return days.map((day) => Number(rows.find((row) => row.day === day)?.total ?? 0));
    }

    private slots(size: number, rows: Array<{ slot: number; total: number }>): number[] {

        return Array.from({ length: size }, (_, index) =>
            rows.filter((row) => Number(row.slot) === index).reduce((sum, row) => sum + Number(row.total), 0));
    }

    private bins(size: number, rows: Array<Record<string, any>>, key: string): number[] {

        return Array.from({ length: size }, (_, index) =>
            rows.filter((row) => Number(row[key]) === index).reduce((sum, row) => sum + Number(row.total), 0));
    }

    private cells(rows: Array<{ weekday: number; hour: number; total: number }>): Record<string, number> {

        return this.merge(rows.map((row) => ({ [`${Number(row.weekday)}-${Number(row.hour)}`]: Number(row.total) })));
    }

    private byState(rows: Array<{ state: number; total: number }>): Record<string, number> {

        return this.merge(rows.map((row) => ({ [String(Number(row.state))]: Number(row.total) })));
    }

    private countBy(rows: Array<{ value: string; total: number }>): Record<string, number> {

        return this.merge(rows.map((row) => ({ [String(row.value || 'não informado')]: Number(row.total) })));
    }

    private count(values: string[]): Record<string, number> {

        const counted: Record<string, number> = {};

        for (const value of values) counted[value] = (counted[value] ?? 0) + 1;

        return counted;
    }

    /** As linhas de cada consulta, pelo `IDMCM` — umas vêm com `idMcm`, outras com `IDMCM`. */
    private byMcm(rows: Array<Record<string, any>>): Map<number, any[]> {

        const grouped = new Map<number, any[]>();

        for (const row of rows) {
            const idMcm = Number(row.idMcm ?? row.IDMCM);
            if (!grouped.has(idMcm)) grouped.set(idMcm, []);
            grouped.get(idMcm).push(row);
        }

        return grouped;
    }

    /**
     * @param rows as listas de `periodRows`, com o parque inteiro
     * @returns cada lista indexada por `idMcm` e `period`, na ordem em que as linhas vieram
     */
    private async byMcmPeriod(rows: PeriodRows): Promise<PeriodRowsIndex> {

        const indexed = {} as Record<string, Map<number, Map<string, any[]>>>;

        for (const [name, list] of Object.entries(rows)) {

            await CondoAdminKpiService.yieldEventLoop(CondoAdminKpiService.CHUNK_DELAY_MS);

            const grouped = new Map<number, Map<string, any[]>>();
            for (const row of list) {
                const idMcm = Number(row.idMcm);
                if (!grouped.has(idMcm)) grouped.set(idMcm, new Map());
                const byPeriod = grouped.get(idMcm);
                if (!byPeriod.has(row.period)) byPeriod.set(row.period, []);
                byPeriod.get(row.period).push(row);
            }
            indexed[name] = grouped;
        }

        return indexed as PeriodRowsIndex;
    }

    private static *chunksOf<T>(items: T[], size: number): Generator<T[]> {

        for (let start = 0; start < items.length; start += size) yield items.slice(start, start + size);
    }

    private static yieldEventLoop(ms: number): Promise<void> {

        return new Promise((resolve) => setTimeout(resolve, ms));
    }

    private merge(maps: Array<Record<string, number>>): Record<string, number> {

        const merged: Record<string, number> = {};

        for (const map of maps)
            for (const [key, value] of Object.entries(map ?? {}))
                merged[key] = (merged[key] ?? 0) + Number(value);

        return merged;
    }
}
