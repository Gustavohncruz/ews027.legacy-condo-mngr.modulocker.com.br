import { DataSource } from 'typeorm';
import {
    LegacyDeliveryNotFoundError,
    LegacyDeliveryQueryService,
} from 'src/common/services/delphi/legacy-delivery/legacy-delivery-query.service';
import { LegacyDeliveryViewAssembler } from 'src/common/services/delphi/legacy-delivery/legacy-delivery-view.assembler';
import { LegacyFilterError } from 'src/common/services/delphi/legacy-filter/legacy-filter';

/**
 * A listagem de encomendas do legado, lida direto das tabelas do Delphi.
 *
 * ## O que precisa estar travado
 *
 * **O escopo do gestor não sai do corpo da requisição.** Ele vira a lista de
 * modulockers por onde a consulta entra; pedir no filtro um condomínio alheio
 * só estreita o conjunto até o vazio. Este é o teste que separa a listagem de
 * um vazamento entre condomínios.
 *
 * **Gestor sem condomínio nenhum vê página vazia**, e não a base inteira nem um
 * erro: `[]` é escopo vazio, `undefined` é ausência de escopo (backoffice).
 *
 * **Encomenda fora do escopo responde "não encontrada"**, e não "sem permissão":
 * distinguir as duas confirmaria a existência do uuid para quem varre.
 *
 * **A janela é a da entrega na porta**, pelos últimos 120 dias, e nada é
 * gravado no banco do Delphi.
 */
describe('LegacyDeliveryQueryService', () => {

    const CONDO_A = 'aaaaaaaa-0000-4000-8000-000000000001';
    const CONDO_B = 'bbbbbbbb-0000-4000-8000-000000000002';
    const UUID = 'cccccccc-0000-4000-8000-000000000003';

    let consultas: { sql: string; params: unknown[] }[];
    let dataSource: { query: jest.Mock };
    let service: LegacyDeliveryQueryService;

    /** A linha crua da encomenda, no mínimo que o assembler precisa. */
    const linha = (over: Record<string, unknown> = {}) => ({
        idTransacao: 218881,
        uuidTransacao: UUID,
        uuidInstall: CONDO_A,
        condoDescription: 'Condomínio A',
        idMcm: 10,
        snMcm: 'MLK-0001',
        mcmDescription: 'Portaria',
        tag: 12,
        boxSize: 'GRANDE',
        recipientName: 'ANA SOUZA',
        recipientPhone: '5511999999999',
        unitText: 'APARTAMENTO 302',
        state: 0,
        createdAt: new Date('2026-09-01T10:00:00Z'),
        closedAt: null,
        pickedAt: null,
        collectedAt: null,
        canceledAt: null,
        lastEventAt: new Date('2026-09-01T10:00:00Z'),
        expiresAt: new Date('2026-09-10T10:00:00Z'),
        stateChangedAt: null,
        deliveryMode: 1,
        carrier: 0,
        obs: null,
        ...over,
    });

    const pagina = () => consultas.find((c) => c.sql.includes('COUNT(*) OVER()'));

    beforeEach(() => {

        consultas = [];

        dataSource = {
            query: jest.fn(async (sql: string, params: unknown[] = []) => {

                consultas.push({ sql, params });

                if (sql.includes('SELECT M.IDMCM')) return [{ IDMCM: 10 }, { IDMCM: 11 }];
                if (sql.includes('COUNT(*) OVER()')) return [{ total: 3, idTransacao: 218881 }];
                if (sql.includes('MLLOGTRANSACAO')) return [];
                if (sql.includes('MLQUEUECMD')) return [];

                return [linha()];
            }),
        };

        service = new LegacyDeliveryQueryService(
            dataSource as unknown as DataSource,
            new LegacyDeliveryViewAssembler(),
        );
    });

    describe('escopo', () => {

        it('gestor sem condomínio nenhum recebe página vazia, sem ir ao banco', async () => {

            const page = await service.search({}, []);

            expect(page.info.total).toBe(0);
            expect(page.data).toEqual([]);
            expect(dataSource.query).not.toHaveBeenCalled();
        });

        it('backoffice entra pela data de entrega, sem lista de modulockers', async () => {

            await service.search({}, undefined);

            expect(consultas.some((c) => c.sql.includes('SELECT M.IDMCM'))).toBe(false);
            expect(pagina()!.sql).toContain('L0.DHINICIO >= DATEADD(DAY, -120, GETUTCDATE())');
            expect(pagina()!.sql).not.toContain('L0.IDMCM IN');
        });

        it('gestor entra pelos modulockers dos condomínios da sessão', async () => {

            await service.search({}, [CONDO_A, CONDO_B]);

            const modulockers = consultas.find((c) => c.sql.includes('SELECT M.IDMCM'))!;

            expect(modulockers.params).toEqual([CONDO_A, CONDO_B]);
            expect(pagina()!.sql).toContain('L0.IDMCM IN (@0, @1)');
            expect(pagina()!.params).toEqual([10, 11]);
        });

        it('gestor cujos condomínios não têm modulocker recebe página vazia', async () => {

            dataSource.query.mockResolvedValueOnce([]);

            const page = await service.search({}, [CONDO_A]);

            expect(page.data).toEqual([]);
            expect(pagina()).toBeUndefined();
        });

        it('filtro do cliente não afrouxa o escopo — os dois valem juntos', async () => {

            await service.search(
                { filters: [{ attribute: 'condoId', operator: 'eq', value: CONDO_B }] },
                [CONDO_A],
            );

            const { sql, params } = pagina()!;

            // Os modulockers da sessão são @0 e @1; o condomínio pedido, @2. A
            // interseção dos dois é vazia, que é o resultado certo.
            expect(sql).toContain('L0.IDMCM IN (@0, @1)');
            expect(sql).toContain('I.UUIDINSTALL = TRY_CONVERT(uniqueidentifier, @2)');
            expect(params).toEqual([10, 11, CONDO_B]);
        });

        it('a busca por id confere o escopo na própria consulta', async () => {

            await service.findByUuid(UUID, [CONDO_A]);

            expect(consultas[0].sql).toContain('T.UUIDTRANSACAO = @0');
            expect(consultas[0].sql).toContain('I.UUIDINSTALL IN (TRY_CONVERT(uniqueidentifier, @1))');
            expect(consultas[0].params).toEqual([UUID, CONDO_A]);
        });

        it('gestor sem condomínio não alcança encomenda alguma por id', async () => {

            await expect(service.findByUuid(UUID, []))
                .rejects.toBeInstanceOf(LegacyDeliveryNotFoundError);

            expect(dataSource.query).not.toHaveBeenCalled();
        });

        it('id malformado é "não encontrada", sem ir ao banco', async () => {

            await expect(service.findByUuid('nao-e-uuid', undefined))
                .rejects.toBeInstanceOf(LegacyDeliveryNotFoundError);

            expect(dataSource.query).not.toHaveBeenCalled();
        });

        it('id que não retorna linha é "não encontrada"', async () => {

            dataSource.query.mockResolvedValueOnce([]);

            await expect(service.findByUuid(UUID, undefined))
                .rejects.toBeInstanceOf(LegacyDeliveryNotFoundError);
        });
    });

    describe('página', () => {

        it('devolve total, tamanho e a janela pedida', async () => {

            const page = await service.search({ limit: 50, offset: 20 }, undefined);

            expect(page.info).toEqual({ total: 3, size: 1, offset: 20, limit: 50 });
            expect(pagina()!.sql).toContain('OFFSET 20 ROWS FETCH NEXT 50 ROWS ONLY');
        });

        it('ordena pela entrega, com o desempate que a paginação exige', async () => {

            await service.search({}, undefined);

            expect(pagina()!.sql).toContain('ORDER BY L.DHINICIO DESC, T.IDTRANSACAO DESC');
        });

        it('o detalhe só vem para as linhas da página', async () => {

            await service.search({}, undefined);

            const detalhe = consultas.find((c) => c.sql.includes('WHERE T.IDTRANSACAO IN'))!;

            expect(detalhe.params).toEqual([218881]);
        });

        it('página além do fim conta o total à parte', async () => {

            dataSource.query.mockImplementation(async (sql: string, params: unknown[] = []) => {
                consultas.push({ sql, params });
                if (sql.includes('COUNT(*) OVER()')) return [];
                if (sql.includes('COUNT(*) total')) return [{ total: 7 }];
                return [];
            });

            const page = await service.search({ offset: 500 }, undefined);

            expect(page.info).toEqual({ total: 7, size: 0, offset: 500, limit: 20 });
        });
    });

    describe('estado e busca livre', () => {

        it('o estado da tela vira os códigos do legado que ele agrupa', async () => {

            await service.search(
                { filters: [{ attribute: 'status', operator: 'eq', value: 'WAITING_PICKUP' }] },
                undefined,
            );

            expect(pagina()!.sql).toContain('T.STTRANSACAO IN (@0, @1, @2, @3, @4, @5, @6)');
            expect(pagina()!.params).toEqual([0, 1, 10, 11, 14, 15, 16]);
        });

        it('retirada é só o 5 (e o 2, que o Delphi não grava): o 10 está na porta', async () => {

            await service.search(
                { filters: [{ attribute: 'status', operator: 'in', value: ['PICKED'] }] },
                undefined,
            );

            expect(pagina()!.params).toEqual([2, 5]);
        });

        it('texto que está no rótulo de um estado acha as encomendas dele', async () => {

            await service.search({ query: 'cancel' }, undefined);

            expect(pagina()!.sql).toContain('T.STTRANSACAO IN');
            expect(pagina()!.params).toEqual(expect.arrayContaining([6, 9, 12]));
        });

        it('texto procura no começo do nome e num pedaço da unidade', async () => {

            await service.search({ query: 'ana' }, [CONDO_A]);

            expect(pagina()!.sql).toContain('U.NMUSUARIO LIKE');
            expect(pagina()!.sql).toContain('DECLARE @unidade TABLE');
            expect(pagina()!.params).toEqual(expect.arrayContaining(['ana%', '%ana%']));
        });

        it('só dígitos é código, porta ou começo do telefone', async () => {

            await service.search({ query: '12' }, undefined);

            expect(pagina()!.sql).toContain('T.IDTRANSACAO =');
            expect(pagina()!.sql).toContain('SELECT BT.IDBOX FROM MLBOX BT');
            expect(pagina()!.sql).toContain('U.TELEFONE LIKE');
        });
    });

    describe('recusa de filtro', () => {

        it('atributo fora do catálogo não chega ao banco', async () => {

            await expect(service.search(
                { filters: [{ attribute: 'senha', operator: 'eq', value: 'x' }] },
                undefined,
            )).rejects.toBeInstanceOf(LegacyFilterError);

            expect(dataSource.query).not.toHaveBeenCalled();
        });

        it('estado fora da lista é recusado', async () => {

            await expect(service.search(
                { filters: [{ attribute: 'status', operator: 'eq', value: 'PERDIDA' }] },
                undefined,
            )).rejects.toBeInstanceOf(LegacyFilterError);
        });

        it('a listagem não oferece busca aproximada', async () => {

            await expect(service.search({ fuzzy: true } as never, undefined))
                .rejects.toThrow('Busca aproximada não existe nesta base');
        });
    });

    describe('filtros', () => {

        /**
         * O drawer abre na primeira ordenação da lista; sem a direção declarada
         * ele abria com a encomenda mais antiga.
         */
        it('declara a ordenação com que a listagem abre: mais nova primeiro', () => {

            expect(service.describeFilters().defaultOrder)
                .toEqual({ attribute: 'createdAt', direction: 'desc' });
        });

        it('a ordenação inicial é uma das que a tela oferece', () => {

            const catalogo = service.describeFilters();

            expect(catalogo.orders.map((order) => order.attribute))
                .toContain(catalogo.defaultOrder.attribute);
        });

        it('publica os seis estados da tela com o rótulo', () => {

            const estado = service.describeFilters().filters.find((filter) => filter.attribute === 'status')!;

            expect(estado.humanize).toEqual({
                WAITING_PICKUP: 'Aguardando retirada',
                PICKED: 'Retirada',
                EXPIRED: 'Vencida',
                CANCELED: 'Cancelada',
                COLLECTED: 'Coletada',
                DOOR_OPEN: 'Porta aberta na entrega',
            });
        });
    });

    describe('detalhe', () => {

        it('a trilha vem de MLLOGTRANSACAO, ordenada pelo id do log', async () => {

            await service.findDetailed(UUID, undefined);

            const trilha = consultas.find((c) => c.sql.includes('MLLOGTRANSACAO'));

            expect(trilha).toBeDefined();
            expect(trilha!.sql).toContain('ORDER BY LT.IDLOGTRANSACAO');
            // Nunca por DHLOGTRANSACAO: a trilha do Delphi não é monotônica.
            expect(trilha!.sql).not.toContain('ORDER BY LT.DHLOGTRANSACAO');
        });

        it('a última renovação é o comando mais recente da rota de renovação', async () => {

            await service.findDetailed(UUID, undefined);

            const fila = consultas.find((c) => c.sql.includes('MLQUEUECMD'));

            expect(fila).toBeDefined();
            expect(fila!.sql).toContain('SELECT TOP 1');
            expect(fila!.sql).toContain('ORDER BY Q.IDQUEUECMD DESC');
            expect(fila!.params).toEqual([218881, '/modulockerrest/v1/api/transaction/renew']);
        });

        it('encomenda nunca renovada sai com lastRenewal nulo', async () => {

            const detalhe = await service.findDetailed(UUID, undefined);

            expect(detalhe.lastRenewal).toBeNull();
        });
    });

    it('nenhuma consulta escreve no banco do Delphi', async () => {

        await service.search({ query: 'ana' }, [CONDO_A]);
        await service.findDetailed(UUID, [CONDO_A]);

        for (const { sql } of consultas)
            expect(sql).not.toMatch(/\b(UPDATE|DELETE|MERGE|CREATE|ALTER|DROP)\b|INSERT INTO (?!@unidade)/i);
    });
});
