"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var CondoAdminKpiService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CondoAdminKpiService = exports.BACKLOG_AGE_BINS = exports.PICKUP_BINS = exports.KPI_DEFAULT_PERIOD = exports.KPI_PERIODS = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const ioredis_1 = require("@nestjs-modules/ioredis");
const ioredis_2 = require("ioredis");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const legacy_delivery_state_1 = require("../../../constants/legacy-delivery-state");
const legacy_status_cached_service_1 = require("../../../../components/ec016.message.bus.modulocker.com.br/ews005/legacy-status-cached/legacy-status-cached.service");
exports.KPI_PERIODS = { '24h': 24, '7d': 24 * 7, '15d': 24 * 15, '30d': 24 * 30 };
exports.KPI_DEFAULT_PERIOD = '30d';
exports.PICKUP_BINS = [15, 30, 60, 120, 240, 480, 720, 1440, 2880, 4320, 7200, 10080];
exports.BACKLOG_AGE_BINS = [24, 72, 168, 360, 720];
let CondoAdminKpiService = CondoAdminKpiService_1 = class CondoAdminKpiService {
    constructor(dataSource, redis, statusCached) {
        this.dataSource = dataSource;
        this.redis = redis;
        this.statusCached = statusCached;
        this.logger = new common_1.Logger(CondoAdminKpiService_1.name);
    }
    async compute() {
        const brt = `DATEADD(HOUR, ${CondoAdminKpiService_1.BRT_OFFSET_HOURS}, GETUTCDATE())`;
        const [clock] = await this.dataSource.query(`
            SELECT GETUTCDATE() now,
                   CONVERT(VARCHAR(10), CAST(${brt} AS DATE), 23) today,
                   DATEADD(HOUR, ${-CondoAdminKpiService_1.BRT_OFFSET_HOURS},
                       CAST(DATEADD(DAY, ${1 - CondoAdminKpiService_1.DAYS}, CAST(${brt} AS DATE)) AS DATETIME)) since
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
                         AND DATEDIFF(MINUTE, K.DTLASTKEEPALIVE, GETUTCDATE()) <= ${CondoAdminKpiService_1.OFFLINE_AFTER_MINUTES}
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
            WHERE L.DHFIM >= @0 AND T.STTRANSACAO IN (${CondoAdminKpiService_1.PICKED_STATES})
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
            WHERE L.DHFIM >= @0 AND T.STTRANSACAO IN (${CondoAdminKpiService_1.PICKED_STATES})
            GROUP BY L.IDMCM, DATEDIFF(HOUR, @0, L.DHFIM)
        `, [hourStart]) ?? [];
        const backlog = await this.dataSource.query(`
            SELECT L.IDMCM idMcm, T.STTRANSACAO state,
                   CASE WHEN L.DHINICIO IS NULL THEN 0 ELSE 1 END deposited,
                   CASE WHEN DATEADD(MINUTE, M.CAHTAVALIDITYMIN, T.DHTRANSACAO) < GETUTCDATE() THEN 1 ELSE 0 END overdue,
                   ${this.binOf('DATEDIFF(HOUR, L.DHINICIO, GETUTCDATE())', exports.BACKLOG_AGE_BINS)} ageBin,
                   COUNT(*) total
            FROM MLTRANSACAO T WITH(NOLOCK)
                CROSS APPLY (
                    SELECT TOP 1 L0.IDMCM, L0.DHINICIO
                    FROM MLLOCACAO L0 WITH(NOLOCK)
                    WHERE L0.IDTRANSACAO = T.IDTRANSACAO
                    ORDER BY L0.IDLOCACAO DESC
                ) L
                JOIN MLMCM M WITH(NOLOCK) ON ( M.IDMCM = L.IDMCM )
            WHERE T.STTRANSACAO IN (${CondoAdminKpiService_1.IN_BOX_STATES})
            GROUP BY L.IDMCM, T.STTRANSACAO,
                CASE WHEN L.DHINICIO IS NULL THEN 0 ELSE 1 END,
                CASE WHEN DATEADD(MINUTE, M.CAHTAVALIDITYMIN, T.DHTRANSACAO) < GETUTCDATE() THEN 1 ELSE 0 END,
                ${this.binOf('DATEDIFF(HOUR, L.DHINICIO, GETUTCDATE())', exports.BACKLOG_AGE_BINS)}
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
        const index = [];
        const pipeline = this.redis.pipeline();
        const [deliveredOf, pickedOf, deliveredHourOf, pickedHourOf, backlogOf, usersOf, appsOf, boxesOf] = [deliveredDaily, pickedDaily, deliveredHourly, pickedHourly, backlog, users, apps, boxes]
            .map((rows) => this.byMcm(rows));
        for (const chunk of CondoAdminKpiService_1.chunksOf(mcms, CondoAdminKpiService_1.CHUNK_SIZE)) {
            await CondoAdminKpiService_1.yieldEventLoop(CondoAdminKpiService_1.CHUNK_DELAY_MS);
            for (const mcm of chunk) {
                const idMcm = Number(mcm.IDMCM);
                const of = (rows) => rows.get(idMcm) ?? [];
                const mcmBoxes = of(boxesOf);
                const mcmBacklog = of(backlogOf);
                const deposited = mcmBacklog.filter((row) => Number(row.deposited) === 1);
                const withApp = Number(of(usersOf).find((row) => Number(row.withApp) === 1)?.total ?? 0);
                const kpi = {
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
                            && (0, legacy_delivery_state_1.legacyDeliveryStatusOf)(Number(row.state)) === 'WAITING_PICKUP')
                            .reduce((sum, row) => sum + Number(row.total), 0),
                        byAge: this.bins(exports.BACKLOG_AGE_BINS.length + 1, deposited, 'ageBin'),
                    },
                    boxesBySize: this.count(mcmBoxes.map((box) => String(box.size ?? ''))),
                    occupancy: this.occupancy(cached.get(String(mcm.SNMCM ?? '')), mcmBoxes),
                    periods: this.periodsOf(idMcm, periodRows),
                };
                index.push({ idMcm, modulockerId: kpi.modulockerId, condoId: kpi.condoId });
                pipeline.set(`${CondoAdminKpiService_1.MCM_KEY}${idMcm}`, JSON.stringify(kpi));
            }
        }
        pipeline.set(CondoAdminKpiService_1.INDEX_KEY, JSON.stringify(index));
        await pipeline.exec();
        return index.length;
    }
    async select(filter, scopedCondoIds) {
        const index = JSON.parse((await this.redis.get(CondoAdminKpiService_1.INDEX_KEY)) ?? '[]');
        const scope = scopedCondoIds?.map((id) => String(id).toLowerCase());
        const condoId = filter?.condoId?.toLowerCase();
        const modulockerId = filter?.modulockerId?.toLowerCase();
        const selected = index.filter((item) => (!scope || scope.includes(item.condoId))
            && (!condoId || item.condoId === condoId)
            && (!modulockerId || item.modulockerId === modulockerId));
        return selected.length
            ? (await this.redis.mget(...selected.map((item) => `${CondoAdminKpiService_1.MCM_KEY}${item.idMcm}`)))
                .filter(Boolean)
                .map((raw) => JSON.parse(raw))
            : [];
    }
    async read(filter, scopedCondoIds, period = exports.KPI_DEFAULT_PERIOD) {
        const kpis = await this.select(filter, scopedCondoIds);
        return { period, ...this.summary(kpis, period) };
    }
    summary(kpis, period) {
        const days = kpis[0]?.days ?? [];
        const sumSeries = (pick, size) => Array.from({ length: size }, (_, index) => kpis.reduce((sum, kpi) => sum + (pick(kpi)?.[index] ?? 0), 0));
        const delivered = sumSeries((kpi) => kpi.delivered, days.length);
        const pickedUp = sumSeries((kpi) => kpi.pickedUp, days.length);
        const lastDays = (series, size) => series.slice(-size).reduce((sum, value) => sum + value, 0);
        const periods = kpis.map((kpi) => kpi.periods?.[period]).filter(Boolean);
        const thirty = kpis.map((kpi) => kpi.periods?.['30d']).filter(Boolean);
        const pickupCount = periods.reduce((sum, data) => sum + data.pickupCount, 0);
        const pickupMinutes = periods.reduce((sum, data) => sum + data.pickupMinutesSum, 0);
        const openDeposited = this.merge(kpis.map((kpi) => kpi.openDeposited));
        const openNotDeposited = this.merge(kpis.map((kpi) => kpi.openNotDeposited));
        const boxesBySize = this.merge(kpis.map((kpi) => kpi.boxesBySize));
        const withReading = kpis.filter((kpi) => kpi.occupancy);
        const occupancyByStatus = this.merge(withReading.map((kpi) => kpi.occupancy.byStatus));
        const occupancyBySize = {};
        for (const kpi of withReading)
            for (const [size, statuses] of Object.entries(kpi.occupancy.bySize))
                occupancyBySize[size] = this.merge([occupancyBySize[size] ?? {}, statuses]);
        const readBoxes = Object.values(occupancyByStatus).reduce((sum, value) => sum + value, 0);
        const occupied = CondoAdminKpiService_1.OCCUPIED_BOX_STATUSES
            .reduce((sum, status) => sum + (occupancyByStatus[status] ?? 0), 0);
        const readingDates = withReading.map((kpi) => kpi.occupancy.at).filter(Boolean).sort();
        const computedDates = kpis.map((kpi) => kpi.computedAt).sort();
        const total = (values) => Object.values(values).reduce((sum, value) => sum + value, 0);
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
    deliveries(kpis, period) {
        const periods = kpis.map((kpi) => kpi.periods?.[period]).filter(Boolean);
        const sum = (pick) => periods.reduce((total, data) => total + pick(data), 0);
        const canceled = (which) => this.merge(periods.map((data) => data[which].canceled));
        const totalOf = (values) => Object.values(values).reduce((total, value) => total + value, 0);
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
        const ratio = (value, of) => of ? Math.round((value / of) * 1000) / 1000 : null;
        const change = (now, before) => before ? Math.round(((now - before) / before) * 1000) / 1000 : null;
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
    series(kpis, period) {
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
        const size = exports.KPI_PERIODS[period] / 24;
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
    pickupTime(kpis, period) {
        const periods = kpis.map((kpi) => kpi.periods?.[period]).filter(Boolean);
        const count = periods.reduce((sum, data) => sum + data.pickupCount, 0);
        const minutes = periods.reduce((sum, data) => sum + data.pickupMinutesSum, 0);
        const histogram = Array.from({ length: exports.PICKUP_BINS.length + 1 }, (_, index) => periods.reduce((sum, data) => sum + (data.pickupHistogram?.[index] ?? 0), 0));
        return {
            period,
            computedAt: this.computedAt(kpis),
            count,
            averageMinutes: count ? Math.round(minutes / count) : null,
            medianMinutesUpTo: this.percentile(histogram, count, 0.5),
            p90MinutesUpTo: this.percentile(histogram, count, 0.9),
            bins: histogram.map((total, index) => ({
                fromMinutes: index === 0 ? 0 : exports.PICKUP_BINS[index - 1],
                toMinutes: exports.PICKUP_BINS[index] ?? null,
                total,
            })),
        };
    }
    heatmap(kpis, period) {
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
    backlog(kpis) {
        const byState = this.merge(kpis.map((kpi) => kpi.openDeposited));
        const byStatus = {};
        for (const [state, total] of Object.entries(byState)) {
            const key = (0, legacy_delivery_state_1.legacyDeliveryStatusOf)(Number(state));
            if (key)
                byStatus[key] = (byStatus[key] ?? 0) + total;
        }
        const byAge = Array.from({ length: exports.BACKLOG_AGE_BINS.length + 1 }, (_, index) => kpis.reduce((sum, kpi) => sum + (kpi.backlog?.byAge?.[index] ?? 0), 0));
        return {
            computedAt: this.computedAt(kpis),
            total: Object.values(byState).reduce((sum, value) => sum + value, 0),
            overdue: kpis.reduce((sum, kpi) => sum + (kpi.backlog?.overdue ?? 0), 0),
            byStatus: Object.entries(byStatus).map(([code, total]) => ({
                code,
                label: legacy_delivery_state_1.LEGACY_DELIVERY_STATUS[code].label,
                total,
            })),
            byState,
            byAge: byAge.map((total, index) => ({
                fromHours: index === 0 ? 0 : exports.BACKLOG_AGE_BINS[index - 1],
                toHours: exports.BACKLOG_AGE_BINS[index] ?? null,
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
    boxes(kpis, period) {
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
    carriers(kpis, period) {
        const merged = new Map();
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
        const byMode = (mode) => rows.filter((row) => row.deliveryMode === mode);
        return {
            period,
            computedAt: this.computedAt(kpis),
            byCarrier: rows
                .sort((a, b) => b.delivered - a.delivered)
                .map((row) => ({
                carrier: row.carrier,
                deliveryMode: { code: row.deliveryMode, label: legacy_delivery_state_1.LEGACY_DELIVERY_MODE_LABELS[String(row.deliveryMode)] ?? null },
                delivered: row.delivered,
                picked: row.picked,
                averagePickupMinutes: row.pickupCount ? Math.round(row.pickupMinutesSum / row.pickupCount) : null,
            })),
            byDeliveryMode: Object.keys(legacy_delivery_state_1.LEGACY_DELIVERY_MODE_LABELS).map((mode) => {
                const of = byMode(Number(mode));
                const count = of.reduce((sum, row) => sum + row.pickupCount, 0);
                return {
                    code: Number(mode),
                    label: legacy_delivery_state_1.LEGACY_DELIVERY_MODE_LABELS[mode],
                    delivered: of.reduce((sum, row) => sum + row.delivered, 0),
                    picked: of.reduce((sum, row) => sum + row.picked, 0),
                    averagePickupMinutes: count ? Math.round(of.reduce((sum, row) => sum + row.pickupMinutesSum, 0) / count) : null,
                };
            }),
        };
    }
    units(kpis, period) {
        const periods = kpis.map((kpi) => kpi.periods?.[period]).filter(Boolean);
        const view = (recipient) => ({
            name: recipient.name,
            unit: recipient.unit,
            delivered: recipient.delivered,
            expiredNow: recipient.expiredNow,
            averagePickupMinutes: recipient.pickupCount
                ? Math.round(recipient.pickupMinutesSum / recipient.pickupCount)
                : null,
        });
        const top = (pick, sort) => periods.flatMap(pick).sort(sort).slice(0, CondoAdminKpiService_1.TOP_RECIPIENTS).map(view);
        const average = (recipient) => recipient.pickupCount ? recipient.pickupMinutesSum / recipient.pickupCount : 0;
        return {
            period,
            computedAt: this.computedAt(kpis),
            recipients: periods.reduce((sum, data) => sum + data.recipients, 0),
            byVolume: top((data) => data.topRecipients.byVolume, (a, b) => b.delivered - a.delivered),
            byExpired: top((data) => data.topRecipients.byExpired, (a, b) => b.expiredNow - a.expiredNow),
            bySlowest: top((data) => data.topRecipients.bySlowest, (a, b) => average(b) - average(a)),
        };
    }
    users(kpis, period) {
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
    equipment(kpis, period) {
        const queue = (kpi) => kpi.periods?.[period]?.queue ?? { total: 0, failed: 0 };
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
    async periodRows(windows, oldest) {
        const params = [oldest];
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
        const brt = (column) => `DATEADD(HOUR, ${CondoAdminKpiService_1.BRT_OFFSET_HOURS}, ${column})`;
        const weekday = (column) => `(DATEDIFF(DAY, '19000101', ${brt(column)}) % 7)`;
        const minutes = 'DATEDIFF(MINUTE, L.DHINICIO, L.DHFIM)';
        const deposits = `
            FROM MLLOCACAO L WITH(NOLOCK)
                JOIN MLTRANSACAO T WITH(NOLOCK) ON ( T.IDTRANSACAO = L.IDTRANSACAO )
                LEFT JOIN MLBOX B WITH(NOLOCK) ON ( B.IDBOX = L.IDBOX )
                LEFT JOIN MLTAMANHOBOX TB WITH(NOLOCK) ON ( TB.IDTAMANHOBOX = B.IDTAMANHOBOX )
            ${P}
            WHERE L.DHINICIO >= @0 AND L.DHINICIO >= P.since AND L.DHINICIO < P.until`;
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
        const pickups = `${closures} AND P.previous = 0 AND L.STTRANSACAO IN (${CondoAdminKpiService_1.PICKED_STATES}) AND L.DHINICIO IS NOT NULL`;
        const pickupBins = await this.dataSource.query(`
            SELECT L.IDMCM idMcm, P.period, ${this.binOf(minutes, exports.PICKUP_BINS)} bin,
                   COUNT(*) total, SUM(CAST(${minutes} AS BIGINT)) minutes
            ${pickups}
            GROUP BY L.IDMCM, P.period, ${this.binOf(minutes, exports.PICKUP_BINS)}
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
                       SUM(CASE WHEN T.STTRANSACAO IN (${CondoAdminKpiService_1.PICKED_STATES}) AND L.DHFIM IS NOT NULL
                                THEN CAST(${minutes} AS BIGINT) ELSE 0 END) pickupMinutesSum,
                       SUM(CASE WHEN T.STTRANSACAO IN (${CondoAdminKpiService_1.PICKED_STATES}) AND L.DHFIM IS NOT NULL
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
            WHERE RANKED.byVolume <= ${CondoAdminKpiService_1.TOP_RECIPIENTS}
               OR ( RANKED.byExpired <= ${CondoAdminKpiService_1.TOP_RECIPIENTS} AND RANKED.expiredNow > 0 )
               OR ( RANKED.bySlowest <= ${CondoAdminKpiService_1.TOP_RECIPIENTS} AND RANKED.pickupCount > 0 )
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
    async queueFloor(since) {
        const [bounds] = await this.dataSource.query(`
            SELECT MIN(IDQUEUECMD) low, MAX(IDQUEUECMD) high FROM MLQUEUECMD WITH(NOLOCK)
        `) ?? [];
        if (!bounds?.high)
            return null;
        let low = Number(bounds.low);
        let high = Number(bounds.high);
        while (low < high) {
            const middle = Math.floor((low + high) / 2);
            const [probe] = await this.dataSource.query(`
                SELECT TOP 1 IDQUEUECMD id, DTCMD at FROM MLQUEUECMD WITH(NOLOCK)
                WHERE IDQUEUECMD >= @0 ORDER BY IDQUEUECMD
            `, [middle]) ?? [];
            if (probe?.at && new Date(probe.at) >= since)
                high = Number(probe.id);
            else
                low = Math.max(middle + 1, Number(probe?.id ?? middle) + 1);
        }
        return low;
    }
    periodsOf(idMcm, rows) {
        const periods = {};
        for (const period of Object.keys(exports.KPI_PERIODS)) {
            const of = (list) => list.get(idMcm)?.get(period) ?? [];
            const counts = (previous) => {
                const closed = of(rows.closed).filter((row) => Number(row.previous) === previous);
                const sumStates = (states) => closed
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
            const ranked = (key, keep) => recipients
                .filter((recipient) => recipient.ranks[key] <= CondoAdminKpiService_1.TOP_RECIPIENTS && keep(recipient))
                .sort((a, b) => a.ranks[key] - b.ranks[key])
                .map(({ ranks: _, ...recipient }) => recipient);
            const carriers = new Map();
            const carrierOf = (row) => {
                const key = `${Number(row.carrier)}-${Number(row.deliveryMode)}`;
                if (!carriers.has(key))
                    carriers.set(key, { carrier: Number(row.carrier), deliveryMode: Number(row.deliveryMode), delivered: 0, picked: 0, pickupMinutesSum: 0, pickupCount: 0 });
                return carriers.get(key);
            };
            for (const row of of(rows.depositCarriers))
                carrierOf(row).delivered += Number(row.total);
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
                pickupHistogram: this.bins(exports.PICKUP_BINS.length + 1, bins, 'bin'),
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
    windowsUntil(now) {
        const until = new Date(now.getTime() + 60_000);
        return Object.entries(exports.KPI_PERIODS).flatMap(([period, hours]) => {
            const since = new Date(now.getTime() - hours * 3_600_000);
            const before = new Date(now.getTime() - 2 * hours * 3_600_000);
            return [
                { period, previous: 0, since, until },
                { period, previous: 1, since: before, until: since },
            ];
        });
    }
    binOf(expression, limits) {
        return `CASE ${limits.map((limit, index) => `WHEN ${expression} < ${limit} THEN ${index}`).join(' ')} ELSE ${limits.length} END`;
    }
    dayOf(column) {
        return `CONVERT(VARCHAR(10), CAST(DATEADD(HOUR, ${CondoAdminKpiService_1.BRT_OFFSET_HOURS}, ${column}) AS DATE), 23)`;
    }
    percentile(histogram, count, fraction) {
        if (!count)
            return null;
        let seen = 0;
        for (let index = 0; index < histogram.length; index++) {
            seen += histogram[index];
            if (seen >= count * fraction)
                return exports.PICKUP_BINS[index] ?? null;
        }
        return null;
    }
    labelCancel(canceled) {
        const origins = {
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
    computedAt(kpis) {
        return kpis.map((kpi) => kpi.computedAt).sort()[0] ?? null;
    }
    occupancy(cached, boxes) {
        const bridges = cached?.status?.results?.bridges;
        if (!Array.isArray(bridges))
            return null;
        const sizeOf = new Map(boxes.map((box) => [Number(box.TAG), String(box.size ?? '')]));
        const byStatus = {};
        const bySize = {};
        for (const bridge of bridges)
            for (const box of Array.isArray(bridge?.boxes) ? bridge.boxes : []) {
                const size = sizeOf.get(Number(box?.tag));
                if (size === undefined)
                    continue;
                const status = String(Number(box?.status));
                byStatus[status] = (byStatus[status] ?? 0) + 1;
                bySize[size] = bySize[size] ?? {};
                bySize[size][status] = (bySize[size][status] ?? 0) + 1;
            }
        return { at: cached.at ?? null, byStatus, bySize };
    }
    async readStatusCache(serials) {
        const cached = new Map();
        for (let start = 0; start < serials.length; start += CondoAdminKpiService_1.STATUS_BATCH) {
            const items = await this.statusCached.read(serials.slice(start, start + CondoAdminKpiService_1.STATUS_BATCH));
            for (const item of items)
                cached.set(item.serialNumber, { at: item.at, status: item.status });
        }
        if (serials.length && !cached.size)
            this.logger.warn(`Sem status em cache no ews005 para ${serials.length} modulocker(s): a ocupação fica ausente`);
        return cached;
    }
    daysUntil(today) {
        const last = new Date(`${today}T00:00:00Z`);
        return Array.from({ length: CondoAdminKpiService_1.DAYS }, (_, index) => {
            const day = new Date(last);
            day.setUTCDate(last.getUTCDate() - (CondoAdminKpiService_1.DAYS - 1 - index));
            return day.toISOString().slice(0, 10);
        });
    }
    hoursUntil(now) {
        const start = new Date(now.getTime() - 23 * 3_600_000);
        start.setUTCMinutes(0, 0, 0);
        return Array.from({ length: 24 }, (_, index) => new Date(start.getTime() + index * 3_600_000).toISOString());
    }
    daily(days, rows) {
        return days.map((day) => Number(rows.find((row) => row.day === day)?.total ?? 0));
    }
    slots(size, rows) {
        return Array.from({ length: size }, (_, index) => rows.filter((row) => Number(row.slot) === index).reduce((sum, row) => sum + Number(row.total), 0));
    }
    bins(size, rows, key) {
        return Array.from({ length: size }, (_, index) => rows.filter((row) => Number(row[key]) === index).reduce((sum, row) => sum + Number(row.total), 0));
    }
    cells(rows) {
        return this.merge(rows.map((row) => ({ [`${Number(row.weekday)}-${Number(row.hour)}`]: Number(row.total) })));
    }
    byState(rows) {
        return this.merge(rows.map((row) => ({ [String(Number(row.state))]: Number(row.total) })));
    }
    countBy(rows) {
        return this.merge(rows.map((row) => ({ [String(row.value || 'não informado')]: Number(row.total) })));
    }
    count(values) {
        const counted = {};
        for (const value of values)
            counted[value] = (counted[value] ?? 0) + 1;
        return counted;
    }
    byMcm(rows) {
        const grouped = new Map();
        for (const row of rows) {
            const idMcm = Number(row.idMcm ?? row.IDMCM);
            if (!grouped.has(idMcm))
                grouped.set(idMcm, []);
            grouped.get(idMcm).push(row);
        }
        return grouped;
    }
    async byMcmPeriod(rows) {
        const indexed = {};
        for (const [name, list] of Object.entries(rows)) {
            await CondoAdminKpiService_1.yieldEventLoop(CondoAdminKpiService_1.CHUNK_DELAY_MS);
            const grouped = new Map();
            for (const row of list) {
                const idMcm = Number(row.idMcm);
                if (!grouped.has(idMcm))
                    grouped.set(idMcm, new Map());
                const byPeriod = grouped.get(idMcm);
                if (!byPeriod.has(row.period))
                    byPeriod.set(row.period, []);
                byPeriod.get(row.period).push(row);
            }
            indexed[name] = grouped;
        }
        return indexed;
    }
    static *chunksOf(items, size) {
        for (let start = 0; start < items.length; start += size)
            yield items.slice(start, start + size);
    }
    static yieldEventLoop(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
    merge(maps) {
        const merged = {};
        for (const map of maps)
            for (const [key, value] of Object.entries(map ?? {}))
                merged[key] = (merged[key] ?? 0) + Number(value);
        return merged;
    }
};
exports.CondoAdminKpiService = CondoAdminKpiService;
CondoAdminKpiService.INDEX_KEY = 'ews027:condo-admin:kpi:index';
CondoAdminKpiService.MCM_KEY = 'ews027:condo-admin:kpi:mcm:';
CondoAdminKpiService.DAYS = 30;
CondoAdminKpiService.BRT_OFFSET_HOURS = -3;
CondoAdminKpiService.OFFLINE_AFTER_MINUTES = 11;
CondoAdminKpiService.OCCUPIED_BOX_STATUSES = [2, 3, 5];
CondoAdminKpiService.STATUS_BATCH = 100;
CondoAdminKpiService.TOP_RECIPIENTS = 10;
CondoAdminKpiService.CHUNK_SIZE = 25;
CondoAdminKpiService.CHUNK_DELAY_MS = 0;
CondoAdminKpiService.PICKED_STATES = legacy_delivery_state_1.LEGACY_DELIVERY_STATUS.PICKED.states.join(', ');
CondoAdminKpiService.IN_BOX_STATES = Object.values(legacy_delivery_state_1.LEGACY_DELIVERY_STATUS)
    .filter((status) => status.inBox)
    .flatMap((status) => [...status.states])
    .join(', ');
exports.CondoAdminKpiService = CondoAdminKpiService = CondoAdminKpiService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __param(1, (0, ioredis_1.InjectRedis)()),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        ioredis_2.default,
        legacy_status_cached_service_1.BusLegacyStatusCachedService])
], CondoAdminKpiService);
//# sourceMappingURL=condo-admin-kpi.service.js.map