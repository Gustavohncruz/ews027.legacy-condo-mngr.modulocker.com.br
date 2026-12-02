import { HttpException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import Redis from 'ioredis';
import { CondoAdminKpiService } from 'src/common/services/delphi/condo-admin/condo-admin-kpi.service';
import { CondoAdminKpiCron } from 'src/common/cronjobs/condo-admin-kpi/condo-admin-kpi.cron';
import { CondoAdminKpiController } from 'src/common/controllers/condo-admin-kpi/condo-admin-kpi.controller';
import { RedisLockService } from 'src/common/providers/redis-lock/redis-lock.service';
import { BusLegacyStatusCachedService } from 'src/components/ec016.message.bus.modulocker.com.br/ews005/legacy-status-cached/legacy-status-cached.service';

/**
 * Os KPIs das encomendas do legado, lidos direto das tabelas do Delphi.
 *
 * ## O que precisa estar travado
 *
 * **O escopo do gestor vale para a soma.** A leitura só junta os modulockers
 * dos condomínios da sessão; filtro por condomínio alheio dá soma vazia.
 *
 * **A ocupação não é inventada.** Sem leitura em cache para o serial, o
 * modulocker fica fora da ocupação; porta que não casa com `MLBOX.TAG` também.
 *
 * **Retirada é o 5**, e não o 10: o 10 está na porta, esperando o morador.
 *
 * **O cálculo não escreve no banco do Delphi.**
 */
describe('KPIs das encomendas do legado', () => {

    const CONDO_A = 'aaaaaaaa-0000-4000-8000-000000000001';
    const CONDO_B = 'bbbbbbbb-0000-4000-8000-000000000002';
    const MCM_A = 'dddddddd-0000-4000-8000-000000000004';
    const MCM_B = 'eeeeeeee-0000-4000-8000-000000000005';

    let respostas: Array<[RegExp, unknown[]]>;
    let consultas: string[];
    let store: Map<string, string>;
    let redis: Record<string, jest.Mock>;
    let bus: { read: jest.Mock };
    let service: CondoAdminKpiService;

    const responde = (padrao: RegExp, linhas: unknown[]) => respostas.unshift([padrao, linhas]);
    const registro = (idMcm: number) => JSON.parse(store.get(`${CondoAdminKpiService.MCM_KEY}${idMcm}`));

    beforeEach(() => {

        respostas = [];
        consultas = [];
        store = new Map();

        const dataSource = {
            query: jest.fn(async (sql: string) => {
                consultas.push(sql);
                for (const [padrao, linhas] of respostas) if (padrao.test(sql)) return linhas;
                return [];
            }),
        };

        const pipeline = {
            set: jest.fn((key: string, value: string) => { store.set(key, value); return pipeline; }),
            exec: jest.fn(async () => []),
        };

        redis = {
            pipeline: jest.fn(() => pipeline),
            get: jest.fn(async (key: string) => store.get(key) ?? null),
            mget: jest.fn(async (...keys: string[]) => keys.map((key) => store.get(key) ?? null)),
        };

        bus = { read: jest.fn(async () => []) };

        service = new CondoAdminKpiService(
            dataSource as unknown as DataSource,
            redis as unknown as Redis,
            bus as unknown as BusLegacyStatusCachedService,
        );

        responde(/SELECT GETUTCDATE\(\) now/, [
            { now: new Date('2026-09-24T20:00:00Z'), today: '2026-09-24', since: new Date('2026-08-26T03:00:00Z') },
        ]);
        responde(/FROM MLMCM M/, [
            { IDMCM: 10, uuidMcm: MCM_A, SNMCM: 'SN-A', DSMCM: 'PORTARIA A', uuidInstall: CONDO_A, DSINSTALL: 'CONDO A', DTLASTKEEPALIVE: new Date(), online: 1 },
            { IDMCM: 20, uuidMcm: MCM_B, SNMCM: 'SN-B', DSMCM: 'PORTARIA B', uuidInstall: CONDO_B, DSINSTALL: 'CONDO B', DTLASTKEEPALIVE: null, online: 0 },
        ]);
        responde(/day, COUNT\(\*\) total\s+FROM MLLOCACAO L WITH\(NOLOCK\)\s+WHERE L\.DHINICIO >= @0/, [
            { idMcm: 10, day: '2026-09-24', total: 3 },
            { idMcm: 10, day: '2026-09-20', total: 2 },
            { idMcm: 20, day: '2026-09-24', total: 5 },
        ]);
        responde(/day, COUNT\(\*\) total[\s\S]*WHERE L\.DHFIM >= @0/, [
            { idMcm: 10, day: '2026-09-24', total: 2 },
            { idMcm: 20, day: '2026-09-01', total: 1 },
        ]);
        responde(/DATEDIFF\(HOUR, @0, L\.DHINICIO\) slot/, [{ idMcm: 10, slot: 23, total: 3 }]);
        responde(/ageBin/, [
            { idMcm: 10, state: 0, deposited: 1, overdue: 0, ageBin: 0, total: 3 },
            { idMcm: 10, state: 0, deposited: 1, overdue: 1, ageBin: 2, total: 1 },
            { idMcm: 10, state: 4, deposited: 1, overdue: 1, ageBin: 3, total: 1 },
            { idMcm: 10, state: 0, deposited: 0, overdue: 0, ageBin: 5, total: 9 },
        ]);
        responde(/X\.withApp/, [
            { IDMCM: 10, withApp: 1, total: 30 },
            { IDMCM: 10, withApp: 0, total: 4 },
            { IDMCM: 20, withApp: 1, total: 12 },
        ]);
        responde(/X\.kind/, [
            { IDMCM: 10, kind: 'version', value: '2.2.1', total: 20 },
            { IDMCM: 10, kind: 'system', value: 'ANDROID', total: 18 },
        ]);
        responde(/SELECT MD\.IDMCM, B\.TAG/, [
            { IDMCM: 10, TAG: 1, size: 'P' },
            { IDMCM: 10, TAG: 2, size: 'P' },
            { IDMCM: 10, TAG: 3, size: 'G' },
            { IDMCM: 20, TAG: 1, size: 'M' },
        ]);
        responde(/expiredNow,\s+SUM\(CASE WHEN T\.STTRANSACAO IN \(7, 8\)/, [
            { idMcm: 10, period: '7d', previous: 0, total: 10, expiredNow: 1, doorOpenNow: 0, boxesUsed: 3, recipients: 6 },
            { idMcm: 10, period: '7d', previous: 1, total: 8, expiredNow: 0, doorOpenNow: 0, boxesUsed: 2, recipients: 5 },
            { idMcm: 20, period: '7d', previous: 0, total: 4, expiredNow: 0, doorOpenNow: 1, boxesUsed: 1, recipients: 4 },
        ]);
        responde(/L\.STTRANSACAO state, COUNT\(\*\) total/, [
            { idMcm: 10, period: '7d', previous: 0, state: 5, total: 6 },
            { idMcm: 10, period: '7d', previous: 0, state: 13, total: 1 },
            { idMcm: 10, period: '7d', previous: 0, state: 12, total: 1 },
            { idMcm: 10, period: '7d', previous: 1, state: 5, total: 4 },
            { idMcm: 10, period: '30d', previous: 0, state: 9, total: 2 },
        ]);
        responde(/ bin,/, [
            { idMcm: 10, period: '7d', bin: 0, total: 4, minutes: 20 },
            { idMcm: 10, period: '7d', bin: 7, total: 2, minutes: 1400 },
        ]);
        responde(/RANKED/, [
            { idMcm: 10, period: '7d', idUsuario: 1, name: 'ANA', unit: 'APTO 1', delivered: 4, expiredNow: 1, pickupMinutesSum: 0, pickupCount: 0, byVolume: 1, byExpired: 1, bySlowest: 2 },
            { idMcm: 10, period: '7d', idUsuario: 2, name: 'BIA', unit: 'APTO 2', delivered: 2, expiredNow: 0, pickupMinutesSum: 600, pickupCount: 1, byVolume: 2, byExpired: 2, bySlowest: 1 },
        ]);

        bus.read.mockResolvedValue([
            {
                serialNumber: 'SN-A',
                at: '2026-09-24T19:00:00.000Z',
                status: { results: { bridges: [{ boxes: [
                    { tag: 1, status: 2 }, { tag: 2, status: 1 }, { tag: 3, status: 5 }, { tag: 99, status: 2 },
                ] }] } },
            },
            { serialNumber: 'SN-B', at: null, status: null },
        ]);
    });

    describe('cálculo', () => {

        it('grava um registro por modulocker e o índice', async () => {

            expect(await service.compute()).toBe(2);

            expect(JSON.parse(store.get(CondoAdminKpiService.INDEX_KEY))).toEqual([
                { idMcm: 10, modulockerId: MCM_A, condoId: CONDO_A },
                { idMcm: 20, modulockerId: MCM_B, condoId: CONDO_B },
            ]);

            const a = registro(10);
            expect(a.days).toHaveLength(30);
            expect(a.days[29]).toBe('2026-09-24');
            expect(a.delivered[29]).toBe(3);
            expect(a.delivered[25]).toBe(2);
            expect(a.hours).toHaveLength(24);
            expect(a.deliveredByHour[23]).toBe(3);
            expect(a.openDeposited).toEqual({ 0: 4, 4: 1 });
            expect(a.openNotDeposited).toEqual({ 0: 9 });
            expect(a.boxesBySize).toEqual({ P: 2, G: 1 });
            expect(a.users).toEqual({ withApp: 30, withoutApp: 4, appVersions: { '2.2.1': 20 }, systems: { ANDROID: 18 } });
        });

        it('retirada é só o 5 (e o 2, que o Delphi não grava): o 10 está na porta', async () => {

            await service.compute();

            const retiradas = consultas.find((sql) => /day, COUNT\(\*\) total[\s\S]*WHERE L\.DHFIM >= @0/.test(sql));
            expect(retiradas).toMatch(/T\.STTRANSACAO IN \(2, 5\)/);
        });

        it('o dia é o de Brasília', async () => {

            await service.compute();

            const entregas = consultas.find((sql) => /WHERE L\.DHINICIO >= @0\s+GROUP BY L\.IDMCM, CONVERT/.test(sql));
            expect(entregas).toMatch(/CAST\(DATEADD\(HOUR, -3, L\.DHINICIO\) AS DATE\)/);
        });

        it('vencida pelo prazo é só a que ainda aguarda retirada', async () => {

            await service.compute();

            // O estado 4 também está vencido, mas já é contado como "vencida".
            expect(registro(10).backlog.overdue).toBe(1);
        });

        it('ocupação só com leitura em cache e porta que casa com MLBOX.TAG', async () => {

            await service.compute();

            expect(registro(10).occupancy).toEqual({
                at: '2026-09-24T19:00:00.000Z',
                byStatus: { 1: 1, 2: 1, 5: 1 },
                bySize: { P: { 1: 1, 2: 1 }, G: { 5: 1 } },
            });
            expect(registro(20).occupancy).toBeNull();
        });

        it('pede o cache ao ews005 num lote só para o parque pequeno', async () => {

            await service.compute();

            expect(bus.read).toHaveBeenCalledTimes(1);
            expect(bus.read).toHaveBeenCalledWith(['SN-A', 'SN-B']);
        });

        it('não escreve no banco do Delphi', async () => {

            await service.compute();

            for (const sql of consultas)
                expect(sql).not.toMatch(/\b(INSERT|UPDATE|DELETE|MERGE|CREATE|ALTER|DROP)\b/i);
        });
    });

    describe('leitura', () => {

        beforeEach(async () => { await service.compute(); });

        it('soma só o escopo do gestor', async () => {

            const kpis = await service.read({}, [CONDO_A]);

            expect(kpis.modulockers).toEqual({ total: 1, online: 1, offline: 0 });
            expect(kpis.deliveries).toEqual({ today: 3, last7Days: 5, last30Days: 5, inPeriod: 0 });
            expect(kpis.activeUsers).toBe(30);
            expect(redis.mget).toHaveBeenCalledWith(`${CondoAdminKpiService.MCM_KEY}10`);
        });

        it('filtro por condomínio alheio dá soma vazia', async () => {

            const kpis = await service.read({ condoId: CONDO_B }, [CONDO_A]);

            expect(kpis.modulockers.total).toBe(0);
            expect(kpis.deliveries.last30Days).toBe(0);
            expect(redis.mget).not.toHaveBeenCalled();
        });

        it('gestor sem condomínio não vê nada', async () => {

            expect((await service.read({}, [])).modulockers.total).toBe(0);
        });

        it('o backoffice soma o parque inteiro, no período pedido', async () => {

            const kpis = await service.read({}, undefined, '7d');

            expect(kpis.period).toBe('7d');
            expect(kpis.modulockers).toEqual({ total: 2, online: 1, offline: 1 });
            expect(kpis.condos).toBe(2);
            expect(kpis.deliveries.today).toBe(8);
            expect(kpis.deliveries.inPeriod).toBe(14);
            expect(kpis.pickups).toEqual({ today: 2, last7Days: 2, last30Days: 3, inPeriod: 6, averageMinutes: 237 });
            expect(kpis.series).toHaveLength(30);
        });

        it('aguardando retirada é o que está no armário; o não depositado vem à parte', async () => {

            const kpis = await service.read({ modulockerId: MCM_A }, undefined);

            expect(kpis.awaitingPickup).toEqual({ total: 5, expired: 1, byState: { 0: 4, 4: 1 } });
            expect(kpis.notDeposited).toEqual({ total: 9, byState: { 0: 9 } });
            expect(kpis.canceledLast30Days).toBe(2);
        });

        it('taxa de ocupação sobre as portas lidas, com a hora da leitura', async () => {

            const kpis = await service.read({}, undefined);

            expect(kpis.occupancy).toEqual(expect.objectContaining({
                modulockersWithReading: 1,
                oldestReadingAt: '2026-09-24T19:00:00.000Z',
                boxesRead: 3,
                occupied: 2,
                rate: 0.667,
            }));
        });

        it('sem cálculo ainda, responde vazio', async () => {

            store.clear();

            const kpis = await service.read({}, undefined);

            expect(kpis.computedAt).toBeNull();
            expect(kpis.occupancy.rate).toBeNull();
        });
    });

    describe('indicadores por período', () => {

        beforeEach(async () => { await service.compute(); });

        it('encerramentos com taxa sobre o encerrado, e variação contra o período anterior', async () => {

            const view = service.deliveries(await service.select({}, [CONDO_A]), '7d');

            expect(view.delivered).toBe(10);
            expect(view.closed).toBe(8);
            expect(view.picked).toEqual({ total: 6, rate: 0.75 });
            expect(view.collected).toEqual({ total: 1, rate: 0.125 });
            expect(view.canceled.total).toBe(1);
            expect(view.canceled.byOrigin).toEqual([
                { state: 6, label: 'Pelo equipamento', total: 0 },
                { state: 9, label: 'Pelo síndico no app', total: 0 },
                { state: 12, label: 'Pelo backoffice', total: 1 },
            ]);
            expect(view.expiredNow).toEqual({ total: 1, rate: 0.1 });
            expect(view.previousPeriod).toEqual({ delivered: 8, picked: 4, collected: 0, canceled: 0 });
            expect(view.change.delivered).toBe(0.25);
            expect(view.change.picked).toBe(0.5);
            expect(view.change.collected).toBeNull();
        });

        it('tempo de retirada: média exata, mediana e p90 pelas faixas', async () => {

            const view = service.pickupTime(await service.select({}, undefined), '7d');

            expect(view.count).toBe(6);
            expect(view.averageMinutes).toBe(237);
            expect(view.medianMinutesUpTo).toBe(15);
            expect(view.p90MinutesUpTo).toBe(1440);
        });

        it('série de 24h é por hora; as demais, por dia', async () => {

            const kpis = await service.select({}, undefined);

            expect(service.series(kpis, '24h').points).toHaveLength(24);
            expect(service.series(kpis, '7d').points).toHaveLength(7);
            expect(service.series(kpis, '15d').points).toHaveLength(15);
            expect(service.series(kpis, '30d').points.map((point) => point.at).pop()).toBe('2026-09-24');
        });

        it('unidades: as que mais recebem, as que deixam vencer e as mais lentas', async () => {

            const view = service.units(await service.select({}, undefined), '7d');

            expect(view.byVolume.map((item) => item.name)).toEqual(['ANA', 'BIA']);
            expect(view.byExpired.map((item) => item.name)).toEqual(['ANA']);
            expect(view.bySlowest).toEqual([
                { name: 'BIA', unit: 'APTO 2', delivered: 2, expiredNow: 0, averagePickupMinutes: 600 },
            ]);
        });

        it('a fila do equipamento não tem índice por data: o piso sai pela chave', async () => {

            expect(consultas.some((sql) => sql.includes('MIN(IDQUEUECMD) low'))).toBe(true);
        });
    });

    describe('controller', () => {

        const backoffice = { accountType: 1 } as never;

        it('período fora da lista é 400', async () => {

            const controller = new CondoAdminKpiController(service);

            await expect(controller.handleDeliveries(backoffice, { period: '2d' }))
                .rejects.toEqual(expect.objectContaining({ status: 400 }));
            await expect(controller.handleDeliveries(backoffice, { period: '2d' }))
                .rejects.toBeInstanceOf(HttpException);
        });

        it('sem período, usa 30 dias', async () => {

            const controller = new CondoAdminKpiController(service);

            expect((await controller.handleDeliveries(backoffice, {})).period).toBe('30d');
        });
    });

    describe('cron', () => {

        it('sem a trava, outra réplica calcula e esta não faz nada', async () => {

            const lock = { acquireLock: jest.fn(async () => false), releaseLock: jest.fn() };
            const kpis = { compute: jest.fn() };

            await new CondoAdminKpiCron(kpis as unknown as CondoAdminKpiService, lock as unknown as RedisLockService).compute();

            expect(kpis.compute).not.toHaveBeenCalled();
            expect(lock.releaseLock).not.toHaveBeenCalled();
        });

        it('solta a trava mesmo quando o cálculo falha', async () => {

            const lock = { acquireLock: jest.fn(async () => true), releaseLock: jest.fn() };
            const kpis = { compute: jest.fn(async () => { throw new Error('banco fora'); }) };

            await new CondoAdminKpiCron(kpis as unknown as CondoAdminKpiService, lock as unknown as RedisLockService).compute();

            expect(lock.releaseLock).toHaveBeenCalledTimes(1);
        });

        it('não sobrepõe execuções na mesma réplica', async () => {

            let termina: () => void;
            const lock = { acquireLock: jest.fn(async () => true), releaseLock: jest.fn() };
            const kpis = { compute: jest.fn(() => new Promise<number>((resolve) => { termina = () => resolve(1); })) };
            const cron = new CondoAdminKpiCron(kpis as unknown as CondoAdminKpiService, lock as unknown as RedisLockService);

            const primeira = cron.compute();
            await new Promise((resolve) => setImmediate(resolve));
            await cron.compute();
            termina();
            await primeira;

            expect(kpis.compute).toHaveBeenCalledTimes(1);
            expect(lock.acquireLock).toHaveBeenCalledTimes(1);
        });
    });

    /**
     * Com o parque inteiro, o cálculo não pode prender o event loop: preso, o
     * processo deixa de mandar o heartbeat e o RabbitMQ derruba as conexões.
     */
    describe('parque grande', () => {

        const PERIODOS = ['24h', '7d', '15d', '30d'];

        const parque = (mcms: number) => {

            const linhas: Record<string, any[]> = {
                delivered: [], bySize: [], depositHeat: [], depositCarriers: [], closed: [], pickupBins: [],
                pickupHeat: [], pickupCarriers: [], recipients: [], activations: [], queue: [],
            };
            const ids = Array.from({ length: mcms }, (_, i) => 1000 + i);

            for (const period of PERIODOS) {
                for (let weekday = 0; weekday < 7; weekday++)
                    for (let hour = 0; hour < 24; hour++)
                        for (const idMcm of ids) {
                            linhas.depositHeat.push({ idMcm, period, weekday, hour, total: (idMcm + hour) % 5 + 1 });
                            linhas.pickupHeat.push({ idMcm, period, weekday, hour, total: (idMcm + weekday) % 3 + 1 });
                        }
                for (const idMcm of ids) {
                    for (const previous of [0, 1]) {
                        linhas.delivered.push({ idMcm, period, previous, total: idMcm % 40, expiredNow: idMcm % 3, doorOpenNow: idMcm % 2, boxesUsed: 7, recipients: 9 });
                        for (const state of [5, 2, 13, 6, 9, 12])
                            linhas.closed.push({ idMcm, period, previous, state, total: (idMcm + state) % 7 });
                    }
                    for (const size of ['P', 'M', 'G', ''])
                        linhas.bySize.push({ idMcm, period, size, total: idMcm % 11 });
                    for (let bin = 0; bin <= 12; bin++)
                        linhas.pickupBins.push({ idMcm, period, bin, total: (idMcm + bin) % 4, minutes: bin * 30 });
                    for (let carrier = 0; carrier < 5; carrier++) {
                        linhas.depositCarriers.push({ idMcm, period, carrier, deliveryMode: carrier % 2, total: carrier + 1 });
                        linhas.pickupCarriers.push({ idMcm, period, carrier: 4 - carrier, deliveryMode: carrier % 2, total: carrier, minutes: carrier * 60 });
                    }
                    for (let rank = 1; rank <= 30; rank++)
                        linhas.recipients.push({
                            idMcm, period, idUsuario: idMcm * 100 + rank, name: `U${rank}`, unit: `APTO ${rank}`,
                            delivered: 31 - rank, expiredNow: rank % 4, pickupMinutesSum: rank * 10, pickupCount: rank % 3,
                            byVolume: rank, byExpired: 31 - rank, bySlowest: (rank * 7) % 31,
                        });
                    linhas.activations.push({ idMcm, period, total: idMcm % 6 });
                    linhas.queue.push({ idMcm, period, total: 20, failed: idMcm % 2 });
                }
            }

            return { ids, linhas };
        };

        /** O `periodsOf` anterior, que filtrava as listas inteiras para cada modulocker: a referência do resultado. */
        const periodsOfAnterior = (alvo: any, idMcm: number, rows: Record<string, any[]>) => {

            const mine = (list: any[]) => list.filter((row) => Number(row.idMcm) === idMcm);
            const periods = {} as Record<string, any>;

            for (const period of PERIODOS) {

                const of = (list: any[]) => mine(list).filter((row) => row.period === period);
                const counts = (previous: number) => {
                    const closed = of(rows.closed).filter((row) => Number(row.previous) === previous);
                    const sumStates = (states: number[]) => closed
                        .filter((row) => states.includes(Number(row.state)))
                        .reduce((sum, row) => sum + Number(row.total), 0);
                    return {
                        delivered: Number(of(rows.delivered).find((row) => Number(row.previous) === previous)?.total ?? 0),
                        picked: sumStates([2, 5]),
                        collected: sumStates([13]),
                        canceled: alvo.merge(closed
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
                const ranked = (key: 'byVolume' | 'byExpired' | 'bySlowest', keep: (recipient: any) => boolean) =>
                    recipients
                        .filter((recipient) => recipient.ranks[key] <= 10 && keep(recipient))
                        .sort((a, b) => a.ranks[key] - b.ranks[key])
                        .map(({ ranks: _, ...recipient }) => recipient);

                const carriers = new Map<string, any>();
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
                    pickupHistogram: alvo.bins(13, bins, 'bin'),
                    heatmap: {
                        deliveries: alvo.cells(of(rows.depositHeat)),
                        pickups: alvo.cells(of(rows.pickupHeat)),
                    },
                    deliveredBySize: alvo.merge(of(rows.bySize).map((row) => ({ [String(row.size ?? '')]: Number(row.total) }))),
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
        };

        it('os indicadores por período saem iguais aos de antes do índice', async () => {

            const { ids, linhas } = parque(40);
            const alvo = service as any;
            const indice = await alvo.byMcmPeriod(linhas);

            for (const idMcm of [...ids, 999_999])
                expect(JSON.stringify(alvo.periodsOf(idMcm, indice)))
                    .toBe(JSON.stringify(periodsOfAnterior(alvo, idMcm, linhas)));
        });

        it('com 500 modulockers, o event loop não fica preso', async () => {

            const { ids, linhas } = parque(500);

            responde(/FROM MLMCM M/, ids.map((IDMCM) => ({
                IDMCM, uuidMcm: `mcm-${IDMCM}`, SNMCM: `SN-${IDMCM}`, DSMCM: 'PORTARIA', uuidInstall: `condo-${IDMCM % 50}`,
                DSINSTALL: 'CONDO', DTLASTKEEPALIVE: null, online: 0,
            })));
            bus.read.mockResolvedValue([]);
            jest.spyOn(service as any, 'periodRows').mockResolvedValue(linhas);

            let anterior = performance.now();
            let maiorIntervalo = 0;
            const relogio = setInterval(() => {
                const agora = performance.now();
                maiorIntervalo = Math.max(maiorIntervalo, agora - anterior);
                anterior = agora;
            }, 10);

            const inicio = performance.now();
            const total = await service.compute();
            const duracao = performance.now() - inicio;
            clearInterval(relogio);

            console.log(`compute com ${ids.length} modulockers: ${duracao.toFixed(0)}ms; maior intervalo do event loop: ${maiorIntervalo.toFixed(0)}ms`);

            expect(total).toBe(500);
            expect(maiorIntervalo).toBeLessThan(200);
        }, 60_000);
    });
});
