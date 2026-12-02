import { LegacyDeliveryQueryService } from 'src/common/services/delphi/legacy-delivery/legacy-delivery-query.service';
import { LegacyDeliveryViewAssembler } from 'src/common/services/delphi/legacy-delivery/legacy-delivery-view.assembler';
import { Ews027Harness, bootstrapEws027Harness } from '../fixtures/ews027-mssql-harness';
import {
    CONDO_A_UUID,
    CONDO_B_UUID,
    MCM_A_ID,
    MCM_B_ID,
    RESIDENT_A_ID,
    RESIDENT_B_ID,
    seedCondoAdminUsers,
} from '../fixtures/condo-admin-user.fixture';

/**
 * A listagem de encomendas contra **MSSQL real**, lida direto das tabelas do
 * Delphi.
 *
 * O que só o banco prova: a janela de 120 dias pela entrega na porta, o
 * agrupamento dos estados, a busca livre com o conjunto de unidades na variável
 * de tabela, a porta pelo `MLBOX.TAG` e o escopo pelos modulockers.
 */

jest.setTimeout(600_000);

describe('Busca de encomendas do legado (integração · MSSQL)', () => {

    let harness: Ews027Harness;
    let service: LegacyDeliveryQueryService;

    const UUID_ABERTA = '70000001-0000-4000-8000-000000000001';

    beforeAll(async () => {

        harness = await bootstrapEws027Harness();
        await seedCondoAdminUsers(harness.dataSource);

        await harness.dataSource.query(`
            SET IDENTITY_INSERT MLTAMANHOBOX ON;
            INSERT INTO MLTAMANHOBOX ( IDTAMANHOBOX, DESCRICAO ) VALUES ( 71, 'P' );
            SET IDENTITY_INSERT MLTAMANHOBOX OFF;
            SET IDENTITY_INSERT MLBOX ON;
            INSERT INTO MLBOX ( IDBOX, IDUNIDADELOGICA, IDTAMANHOBOX, TAG ) VALUES
                ( 7201, 6100, 71, 12 ), ( 7202, 6100, 71, 13 ), ( 7203, 6200, 71, 12 );
            SET IDENTITY_INSERT MLBOX OFF;

            DECLARE @agora DATETIME = GETUTCDATE();
            SET IDENTITY_INSERT MLTRANSACAO ON;
            INSERT INTO MLTRANSACAO ( IDTRANSACAO, UUIDTRANSACAO, IDUSUARIODEST, STTRANSACAO, DHTRANSACAO, DTSTTRANSACAO, DELIVERYMODE, ENTREGADOR ) VALUES
                ( 8001, @2, @0, 0,  DATEADD(DAY, -1, @agora),   DATEADD(DAY, -1, @agora), 1, 0 ),
                ( 8002, NEWID(), @0, 10, DATEADD(DAY, -2, @agora), DATEADD(DAY, -2, @agora), 1, 0 ),
                ( 8003, NEWID(), @0, 5,  DATEADD(DAY, -3, @agora), DATEADD(DAY, -3, @agora), 0, 0 ),
                ( 8004, NEWID(), @0, 12, DATEADD(DAY, -1, @agora), DATEADD(DAY, -1, @agora), 1, 0 ),
                ( 8005, NEWID(), @0, 5,  DATEADD(DAY, -200, @agora), DATEADD(DAY, -199, @agora), 1, 0 ),
                ( 8006, NEWID(), @1, 0,  DATEADD(DAY, -1, @agora), DATEADD(DAY, -1, @agora), 1, 0 );
            SET IDENTITY_INSERT MLTRANSACAO OFF;
            SET IDENTITY_INSERT MLLOCACAO ON;
            INSERT INTO MLLOCACAO ( IDLOCACAO, IDTRANSACAO, IDMCM, IDBOX, DHINICIO, DHFIM ) VALUES
                ( 8101, 8001, @3, 7201, DATEADD(DAY, -1, @agora), NULL ),
                ( 8102, 8002, @3, 7202, DATEADD(DAY, -2, @agora), NULL ),
                ( 8103, 8003, @3, 7201, DATEADD(DAY, -4, @agora), DATEADD(DAY, -3, @agora) ),
                ( 8104, 8004, @3, 7202, DATEADD(DAY, -150, @agora), DATEADD(DAY, -1, @agora) ),
                ( 8105, 8005, @3, 7201, DATEADD(DAY, -200, @agora), DATEADD(DAY, -199, @agora) ),
                ( 8106, 8006, @4, 7203, DATEADD(DAY, -1, @agora), NULL );
            SET IDENTITY_INSERT MLLOCACAO OFF;
        `, [RESIDENT_A_ID, RESIDENT_B_ID, UUID_ABERTA, MCM_A_ID, MCM_B_ID]);

        service = new LegacyDeliveryQueryService(harness.dataSource, new LegacyDeliveryViewAssembler());
    });

    afterAll(async () => {
        if (harness) await harness.stop();
    });

    const codigos = (page: { data: Array<Record<string, unknown>> }) =>
        page.data.map((item) => item.legacyCode).sort();

    it('a janela é a da entrega na porta: o cancelado de hoje entregue há 150 dias fica de fora', async () => {

        const page = await service.search({}, [CONDO_A_UUID]);

        expect(codigos(page)).toEqual([8001, 8002, 8003]);
        expect(page.info.total).toBe(3);
    });

    it('o escopo é pelos modulockers do condomínio da sessão', async () => {

        expect(codigos(await service.search({}, [CONDO_B_UUID]))).toEqual([8006]);
        expect(codigos(await service.search({}, undefined))).toEqual([8001, 8002, 8003, 8006]);
    });

    it('aguardando retirada inclui o 10, que está na porta', async () => {

        const page = await service.search(
            { filters: [{ attribute: 'status', operator: 'eq', value: 'WAITING_PICKUP' }] },
            [CONDO_A_UUID],
        );

        expect(codigos(page)).toEqual([8001, 8002]);
    });

    it('retirada traz as datas de entrega e de retirada da locação', async () => {

        const [item] = (await service.search(
            { filters: [{ attribute: 'status', operator: 'eq', value: 'PICKED' }] },
            [CONDO_A_UUID],
        )).data as Array<Record<string, any>>;

        expect(item.legacyCode).toBe(8003);
        expect(item.status).toEqual({ code: 'PICKED', label: 'Retirada' });
        expect(item.pickedAt).not.toBeNull();
        expect(new Date(item.pickedAt).getTime()).toBeGreaterThan(new Date(item.createdAt).getTime());
        expect(item.finished).toBe(true);
    });

    it('busca livre pelo nome, pela unidade e pelo rótulo do estado', async () => {

        expect(codigos(await service.search({ query: 'ana' }, [CONDO_A_UUID]))).toEqual([8001, 8002, 8003]);
        expect(codigos(await service.search({ query: '101' }, [CONDO_A_UUID]))).toEqual([]);
        expect(codigos(await service.search({ query: 'APTO 1' }, [CONDO_A_UUID]))).toEqual([8001, 8002, 8003]);
        expect(codigos(await service.search({ query: 'aguard' }, [CONDO_A_UUID]))).toEqual([8001, 8002]);
        expect(codigos(await service.search({ query: 'APTO 1' }, undefined))).toEqual([8001, 8002, 8003]);
    });

    it('só dígitos acha pela porta e pelo código', async () => {

        expect(codigos(await service.search({ query: '13' }, [CONDO_A_UUID]))).toEqual([8002]);
        expect(codigos(await service.search({ query: '8003' }, [CONDO_A_UUID]))).toEqual([8003]);
        expect(codigos(await service.search(
            { filters: [{ attribute: 'tag', operator: 'in', value: [12] }] },
            undefined,
        ))).toEqual([8001, 8003, 8006]);
    });

    it('filtra pela unidade e pela forma de entrega', async () => {

        expect(codigos(await service.search(
            { filters: [{ attribute: 'unit', operator: 'like', value: '101' }] },
            [CONDO_A_UUID],
        ))).toEqual([8001, 8002, 8003]);
        expect(codigos(await service.search(
            { filters: [{ attribute: 'deliveryMode', operator: 'eq', value: 0 }] },
            [CONDO_A_UUID],
        ))).toEqual([8003]);
    });

    it('a busca por id não depende da janela, mas respeita o escopo', async () => {

        const row = await service.findByUuid(UUID_ABERTA, [CONDO_A_UUID]);

        expect(Number(row.idTransacao)).toBe(8001);
        await expect(service.findByUuid(UUID_ABERTA, [CONDO_B_UUID])).rejects.toThrow('Encomenda não localizada');
    });
});
