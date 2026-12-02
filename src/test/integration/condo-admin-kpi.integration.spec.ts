import Redis from 'ioredis';
import { CondoAdminKpiService } from 'src/common/services/delphi/condo-admin/condo-admin-kpi.service';
import { BusLegacyStatusCachedService } from 'src/components/ec016.message.bus.modulocker.com.br/ews005/legacy-status-cached/legacy-status-cached.service';
import { Ews027Harness, bootstrapEws027Harness, seed } from '../fixtures/ews027-mssql-harness';
import {
    CONDO_A_UUID,
    CONDO_B_UUID,
    MCM_A_ID,
    MCM_B_ID,
    RESIDENT_A_ID,
    createDispatchTables,
    seedCondoAdminUsers,
} from '../fixtures/condo-admin-user.fixture';

/**
 * O cálculo dos KPIs contra **MSSQL real**.
 *
 * O que só o banco prova: o corte do dia de Brasília sobre datas em UTC, as
 * janelas de cada período, os agrupamentos por modulocker e a contagem de
 * usuários e portas — tudo lido direto de `MLTRANSACAO` e `MLLOCACAO`. O Redis
 * e o ews005 são dublês.
 */

jest.setTimeout(600_000);

describe('KPIs das encomendas do legado (integração · MSSQL)', () => {

    let harness: Ews027Harness;
    let service: CondoAdminKpiService;
    const store = new Map<string, string>();

    beforeAll(async () => {

        harness = await bootstrapEws027Harness();
        await seedCondoAdminUsers(harness.dataSource);

        await createDispatchTables(harness.dataSource);
        await harness.dataSource.query(`
            IF OBJECT_ID('MLMCMKEEPALIVE') IS NULL
            CREATE TABLE MLMCMKEEPALIVE ( IDMCM INT NOT NULL, DTLASTKEEPALIVE DATETIME NULL );
        `);

        // Uma entrega às 22h de ontem em Brasília já é hoje em UTC, e tem de
        // contar ontem. O `DHINICIO` é a entrega na porta; o `DHFIM`, o
        // encerramento — e o `DHTRANSACAO` o Delphi regrava a cada evento.
        await harness.dataSource.query(`
            DECLARE @hojeBrt DATETIME = CAST(CAST(DATEADD(HOUR, -3, GETUTCDATE()) AS DATE) AS DATETIME);
            DECLARE @inicioHojeUtc DATETIME = DATEADD(HOUR, 3, @hojeBrt);
            SET IDENTITY_INSERT MLTRANSACAO ON;
            INSERT INTO MLTRANSACAO ( IDTRANSACAO, IDUSUARIODEST, STTRANSACAO, DHTRANSACAO, DTSTTRANSACAO ) VALUES
                ( 7001, @2, 0,  DATEADD(MINUTE, 10, @inicioHojeUtc), DATEADD(MINUTE, 10, @inicioHojeUtc) ),
                ( 7002, @2, 5,  DATEADD(MINUTE, 80, @inicioHojeUtc), DATEADD(MINUTE, 80, @inicioHojeUtc) ),
                ( 7003, @2, 5,  DATEADD(HOUR, -1, @inicioHojeUtc), DATEADD(HOUR, -1, @inicioHojeUtc) ),
                ( 7004, @2, 12, DATEADD(DAY, -2, @inicioHojeUtc), DATEADD(DAY, -2, @inicioHojeUtc) ),
                ( 7005, @2, 0,  DATEADD(MINUTE, 30, @inicioHojeUtc), DATEADD(MINUTE, 30, @inicioHojeUtc) ),
                ( 7006, @2, 4,  DATEADD(DAY, -40, @inicioHojeUtc), DATEADD(DAY, -39, @inicioHojeUtc) );
            SET IDENTITY_INSERT MLTRANSACAO OFF;
            SET IDENTITY_INSERT MLLOCACAO ON;
            INSERT INTO MLLOCACAO ( IDLOCACAO, IDTRANSACAO, IDMCM, DHINICIO, DHFIM ) VALUES
                ( 7101, 7001, @0, DATEADD(MINUTE, 10, @inicioHojeUtc), NULL ),
                ( 7102, 7002, @0, DATEADD(MINUTE, 20, @inicioHojeUtc), DATEADD(MINUTE, 80, @inicioHojeUtc) ),
                ( 7103, 7003, @0, DATEADD(HOUR, -2, @inicioHojeUtc), DATEADD(HOUR, -1, @inicioHojeUtc) ),
                ( 7104, 7004, @0, DATEADD(DAY, -3, @inicioHojeUtc), DATEADD(DAY, -2, @inicioHojeUtc) ),
                ( 7105, 7005, @0, NULL, NULL ),
                ( 7106, 7006, @1, DATEADD(DAY, -40, @inicioHojeUtc), NULL );
            SET IDENTITY_INSERT MLLOCACAO OFF;
            INSERT INTO MLMCMKEEPALIVE ( IDMCM, DTLASTKEEPALIVE ) VALUES ( @0, GETUTCDATE() ), ( @1, DATEADD(HOUR, -1, GETUTCDATE()) );
            INSERT INTO MLQUEUECMD ( DTCMD, STCMD, IDMCM ) VALUES
                ( DATEADD(DAY, -90, GETUTCDATE()), 8, @0 ),
                ( DATEADD(DAY, -3, GETUTCDATE()), 4, @0 ),
                ( DATEADD(DAY, -2, GETUTCDATE()), 8, @0 );
        `, [MCM_A_ID, MCM_B_ID, RESIDENT_A_ID]);

        await seed(harness.dataSource, async (insert) => {
            await insert('MLTAMANHOBOX', { IDTAMANHOBOX: 61, DESCRICAO: 'P' });
            await insert('MLTAMANHOBOX', { IDTAMANHOBOX: 5, DESCRICAO: 'C' });
            await insert('MLBOX', { IDBOX: 6101, IDUNIDADELOGICA: 6100, IDTAMANHOBOX: 61, TAG: 1 });
            await insert('MLBOX', { IDBOX: 6102, IDUNIDADELOGICA: 6100, IDTAMANHOBOX: 61, TAG: 2 });
            await insert('MLBOX', { IDBOX: 6103, IDUNIDADELOGICA: 6100, IDTAMANHOBOX: 5, TAG: 3 });
        });

        const pipeline = {
            set: (key: string, value: string) => { store.set(key, value); return pipeline; },
            exec: async () => [],
        };
        const redis = {
            pipeline: () => pipeline,
            get: async (key: string) => store.get(key) ?? null,
            mget: async (...keys: string[]) => keys.map((key) => store.get(key) ?? null),
        };
        const bus = {
            read: async () => [{
                serialNumber: 'MCM-ADM-A',
                at: '2026-09-24T19:00:00.000Z',
                status: { results: { bridges: [{ boxes: [{ tag: 1, status: 2 }, { tag: 2, status: 1 }, { tag: 3, status: 2 }] }] } },
            }],
        };

        service = new CondoAdminKpiService(
            harness.dataSource,
            redis as unknown as Redis,
            bus as unknown as BusLegacyStatusCachedService,
        );

        await service.compute();
    }, 600_000);

    afterAll(async () => {
        if (harness) await harness.stop();
    });

    it('conta entregas e retiradas no dia de Brasília', async () => {

        const kpis = await service.read({}, [CONDO_A_UUID]);

        expect(kpis.deliveries.today).toBe(2);
        expect(kpis.deliveries.last7Days).toBe(4);
        expect(kpis.pickups.today).toBe(1);
        expect(kpis.pickups.last7Days).toBe(2);
        expect(kpis.pickups.averageMinutes).toBe(60);
        expect(kpis.canceledLast30Days).toBe(1);
    });

    it('cada período conta o que caiu nele, com a variação contra o anterior', async () => {

        const kpis = await service.select({}, [CONDO_A_UUID]);

        const dia = service.deliveries(kpis, '24h');
        const semana = service.deliveries(kpis, '7d');

        expect(semana.delivered).toBe(4);
        expect(semana.picked.total).toBe(2);
        expect(semana.canceled.byOrigin.find((origem) => origem.state === 12).total).toBe(1);
        expect(semana.closed).toBe(3);
        expect(dia.delivered).toBeLessThanOrEqual(semana.delivered);
        expect(service.pickupTime(kpis, '7d')).toEqual(expect.objectContaining({ count: 2, averageMinutes: 60 }));
    });

    it('a fila do equipamento conta só o que caiu no período', async () => {

        const equipamento = service.equipment(await service.select({}, [CONDO_A_UUID]), '7d');

        expect(equipamento.queue).toEqual({ total: 2, failed: 1, failureRate: 0.5 });
    });

    it('separa o que está no armário do que nunca foi depositado', async () => {

        const kpis = await service.read({}, [CONDO_A_UUID]);

        expect(kpis.awaitingPickup).toEqual({ total: 1, expired: 0, byState: { 0: 1 } });
        expect(kpis.notDeposited).toEqual({ total: 1, byState: { 0: 1 } });
    });

    it('equipamento, usuários ativos e portas vêm das tabelas do Delphi', async () => {

        const a = await service.read({}, [CONDO_A_UUID]);
        const b = await service.read({}, [CONDO_B_UUID]);

        expect(a.modulockers).toEqual({ total: 1, online: 1, offline: 0 });
        expect(b.modulockers).toEqual({ total: 1, online: 0, offline: 1 });
        expect(a.activeUsers).toBe(2);
        expect(a.boxes).toEqual({ total: 2, bySize: { P: 2 } });
        expect(b.awaitingPickup).toEqual({ total: 1, expired: 1, byState: { 4: 1 } });
    });

    it('a ocupação casa a porta pela TAG e ignora o tamanho 5', async () => {

        const kpis = await service.read({}, [CONDO_A_UUID]);

        expect(kpis.occupancy).toEqual(expect.objectContaining({
            boxesRead: 2, occupied: 1, rate: 0.5, byStatus: { 1: 1, 2: 1 }, bySize: { P: { 1: 1, 2: 1 } },
        }));
    });
});
