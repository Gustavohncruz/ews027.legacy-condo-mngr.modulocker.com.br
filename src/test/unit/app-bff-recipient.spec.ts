import { DataSource } from 'typeorm';
import { AppBffRecipientService } from 'src/common/services/delphi/app-bff/app-bff-recipient.service';

/**
 * A busca de destinatários do app do síndico, reproduzindo o
 * `TClientUserNewApp` do Delphi.
 *
 * ## O que precisa estar travado
 *
 * **A lista de modulockers chega do app como CSV** e o Delphi a interpola direto
 * na SQL. Aqui ela vira parâmetro, e o teste garante que nenhum valor volte a
 * entrar no texto da consulta.
 *
 * **O segundo ramo da união não é redundante.** Ele traz quem está em estado 2
 * — desativado — mas tem encomenda em aberto. Sem ele, o morador desativado
 * some da tela do síndico antes de retirar a encomenda que ainda está na caixa.
 *
 * **Os estados de encomenda são outros.** Aqui é `(0,4,8,14,15,16)`, e não o
 * `(0,4,14)` de `OpenTransaction`. Alinhar os dois "por consistência" muda a
 * contagem que aparece ao lado de cada morador.
 */
describe('AppBffRecipientService', () => {
    let queries: { sql: string; parameters: unknown[] }[];

    function comRespostas(...respostas: unknown[][]): AppBffRecipientService {
        let chamada = 0;

        const dataSource = {
            query: jest.fn(async (sql: string, parameters: unknown[]) => {
                queries.push({ sql, parameters });
                return respostas[chamada++] ?? [];
            }),
        } as unknown as DataSource;

        return new AppBffRecipientService(dataSource);
    }

    const busca = {
        siteIds: ['4001,4002'],
        search: 'Fulano',
        appStatus: ['1,2'],
        offset: 0,
        quantity: 20,
    };

    beforeEach(() => {
        queries = [];
    });

    describe('a lista de modulockers', () => {
        it('aceita o CSV que o app manda e vira parametro', async () => {
            await comRespostas([{ QTD: 0 }]).search({ ...busca, quantity: 0 });

            expect(queries[0].sql).not.toContain('4001');
            expect(queries[0].parameters).toContain(4001);
            expect(queries[0].parameters).toContain(4002);
        });

        it('descarta valor que nao e modulocker', async () => {
            await comRespostas([{ QTD: 0 }]).search({
                ...busca,
                siteIds: ['4001, nao-numero, 0, -5'],
                quantity: 0,
            });

            expect(queries[0].parameters).toContain(4001);
            expect(queries[0].parameters).not.toContain(0);
            expect(queries[0].parameters).not.toContain(-5);
        });

        /** Sem modulocker nao ha o que buscar, e ir ao banco so gastaria tempo. */
        it('nao consulta quando nao sobrou modulocker nenhum', async () => {
            const resultado = await comRespostas([]).search({ ...busca, siteIds: ['nada'] });

            expect(queries).toHaveLength(0);
            expect(resultado).toEqual({ total: 0, recipients: [] });
        });

        it('nao interpola o termo de busca na SQL', async () => {
            await comRespostas([{ QTD: 0 }]).search({
                ...busca,
                search: "'; DROP TABLE MLUSUARIO --",
                quantity: 0,
            });

            expect(queries[0].sql).not.toContain('DROP TABLE');
            expect(queries[0].parameters).toContain("%'; DROP TABLE MLUSUARIO --%");
        });
    });

    describe('o recorte da busca', () => {
        it('procura por nome, telefone e complemento', async () => {
            await comRespostas([{ QTD: 0 }]).search({ ...busca, quantity: 0 });

            expect(queries[0].sql).toContain('U.NMUSUARIO LIKE');
            expect(queries[0].sql).toContain('U.TELEFONE LIKE');
            expect(queries[0].sql).toContain('CP.VLCOMPLEMENTO LIKE');
        });

        /** Sem isto o morador desativado com encomenda some da tela. */
        it('inclui quem esta desativado mas tem encomenda em aberto', async () => {
            await comRespostas([{ QTD: 0 }]).search({ ...busca, quantity: 0 });

            expect(queries[0].sql).toContain('GU.STUSUARIO = 2');
            expect(queries[0].sql).toContain('UNION');
        });

        it('usa os estados de encomenda da tela do sindico', async () => {
            await comRespostas([{ QTD: 0 }]).search({ ...busca, quantity: 0 });

            expect(queries[0].sql).toContain('0, 4, 8, 14, 15, 16');
        });

        it('filtra por estado do app quando o filtro veio', async () => {
            await comRespostas([{ QTD: 0 }]).search({ ...busca, quantity: 0 });

            expect(queries[0].sql).toContain('U.IDSTAPP IN');
        });

        it('nao filtra por estado do app quando o filtro veio vazio', async () => {
            await comRespostas([{ QTD: 0 }]).search({
                ...busca,
                appStatus: [],
                quantity: 0,
            });

            expect(queries[0].sql).not.toContain('U.IDSTAPP IN');
        });
    });

    describe('contagem e pagina', () => {
        /** A primeira chamada da tela pede so o total, para dimensionar a lista. */
        it('quantidade zero devolve so o total, sem ir buscar a pagina', async () => {
            const resultado = await comRespostas([{ QTD: 42 }]).search({
                ...busca,
                quantity: 0,
            });

            expect(resultado).toEqual({ total: 42, recipients: [] });
            expect(queries).toHaveLength(1);
        });

        it('mantem a ordem do original', async () => {
            await comRespostas([{ QTD: 1 }], []).search(busca);

            expect(queries[1].sql).toContain('ORDER BY ENCOMENDA, NMUSUARIO, STAPP');
        });

        /**
         * O `#tabela` do original vive na conexão, e o TypeORM usa pool: as duas
         * consultas podiam cair em conexões diferentes. Vira CTE.
         */
        it('nao usa tabela temporaria', async () => {
            await comRespostas([{ QTD: 1 }], []).search(busca);

            expect(queries[1].sql).not.toContain('#tabela');
            expect(queries[1].sql).toContain('WITH CANDIDATOS AS');
        });

        /**
         * A marca que ordena a lista vale para todo candidato, e nao so para a
         * pagina — nao da para paginar antes de calcula-la. Com `COUNT(DISTINCT)`
         * ali, um condominio de 560 destinatarios levava mais de 10s e estourava
         * o tempo do barramento; o `EXISTS` para na primeira linha.
         */
        it('a ordem por encomenda usa EXISTS, e nao contagem', async () => {
            await comRespostas([{ QTD: 1 }], []).search(busca);

            const pagina = queries[1].sql;
            const ordenacao = pagina.slice(0, pagina.indexOf('ENCOMENDA\n'));

            expect(ordenacao).toContain('EXISTS');
            expect(ordenacao).not.toContain('COUNT(DISTINCT');
        });

        it('mapeia o destinatario com a contagem de encomendas', async () => {
            const { recipients } = await comRespostas(
                [{ QTD: 1 }],
                [{ IDUSUARIO: 100_001, NMUSUARIO: 'Fulano', TELEFONE: '5511', IDSTAPP: 2, QTD: 3 }],
                [],
            ).search(busca);

            expect(recipients[0]).toMatchObject({
                id: '100001',
                name: 'Fulano',
                deliveryCount: 3,
                appStatus: 2,
            });
        });

        it('campo nulo sai como vazio, nunca nulo', async () => {
            const { recipients } = await comRespostas(
                [{ QTD: 1 }],
                [{ IDUSUARIO: 100_001, NMUSUARIO: null, TELEFONE: null, IDSTAPP: null, QTD: null }],
                [],
            ).search(busca);

            expect(recipients[0].name).toBe('');
            expect(recipients[0].phone).toBe('');
            expect(recipients[0].deliveryCount).toBe(0);
        });
    });

    /**
     * O `INSTALACOES` do contrato. O app do sindico faz `INSTALACOES[0].MCMS[0]`
     * sem conferir: lista vazia quebra a tela de destinatarios.
     */
    describe('as instalacoes do destinatario', () => {
        const destinatario = [{ IDUSUARIO: 100_001, NMUSUARIO: 'Fulano', TELEFONE: '5511', IDSTAPP: 2, QTD: 0 }];

        it('traz o site e os modulockers de cada um', async () => {
            const { recipients } = await comRespostas(
                [{ QTD: 1 }],
                destinatario,
                [],
                [{ IDUSUARIO: 100_001, IDSITE: 'CCE-260325', DSINSTALL: 'Edificio Aurora', IDINSTALL: 88 }],
                [{
                    IDUSUARIO: 100_001, IDINSTALL: 88,
                    IDMCM: 4001, DSMCM: 'Portaria', IDENDERECO: 7001, STUSUARIO: 0,
                    LOGRADOURO: 'Rua das Flores', NUMERO: '123', BAIRRO: 'Centro',
                    CEP: '12345-678', DSCIDADE: 'Sao Paulo', DSUF: 'SP',
                }],
            ).search(busca);

            expect(recipients[0].sites).toEqual([{
                siteId: 'CCE-260325',
                siteDescription: 'Edificio Aurora',
                modulockers: [{
                    modulockerId: '4001',
                    modulockerDescription: 'Portaria',
                    addressId: '7001',
                    street: 'Rua das Flores',
                    number: '123',
                    district: 'Centro',
                    zipCode: '12345-678',
                    city: 'Sao Paulo',
                    state: 'SP',
                    membership: 'active',
                    status: 0,
                }],
            }]);
        });

        /**
         * O `MCMS[].STUSUARIO` do Delphi e o `GRUS.STUSUARIO` cru do vinculo
         * (`SQL_MCMS`, filtro `IN (0,2,3)` ou nulo): bloqueado sai 3 e
         * removido sai 2, nao 0.
         */
        it('o estado do vinculo sai cru, como o Delphi', async () => {
            const { recipients } = await comRespostas(
                [{ QTD: 1 }],
                destinatario,
                [],
                [{ IDUSUARIO: 100_001, IDSITE: 'CCE-260325', DSINSTALL: 'Edificio Aurora', IDINSTALL: 88 }],
                [
                    { IDUSUARIO: 100_001, IDINSTALL: 88, IDMCM: 4001, STUSUARIO: 3 },
                    { IDUSUARIO: 100_001, IDINSTALL: 88, IDMCM: 4002, STUSUARIO: 2 },
                    { IDUSUARIO: 100_001, IDINSTALL: 88, IDMCM: 4003, STUSUARIO: null },
                ],
            ).search(busca);

            expect(recipients[0].sites[0].modulockers.map((m) => [m.modulockerId, m.status]))
                .toEqual([['4001', 3], ['4002', 2], ['4003', 0]]);
        });

        /** 4 e o vinculo pendente de aprovacao; 0 e o ativo. */
        it('vinculo pendente sai como pendente', async () => {
            const { recipients } = await comRespostas(
                [{ QTD: 1 }],
                destinatario,
                [],
                [{ IDUSUARIO: 100_001, IDSITE: 'CCE-260325', DSINSTALL: 'Edificio Aurora', IDINSTALL: 88 }],
                [{ IDUSUARIO: 100_001, IDINSTALL: 88, IDMCM: 4001, STUSUARIO: 4 }],
            ).search(busca);

            expect(recipients[0].sites[0].modulockers[0].membership).toBe('pending');
        });

        /**
         * O `IDUSUARIO` e o `IDINSTALL` entram como parametro, e nao no texto da
         * consulta — a lista de modulockers ja e a unica coisa interpolada, e por
         * quantidade, nunca por valor.
         */
        it('nao interpola id nenhum na consulta das instalacoes', async () => {
            await comRespostas(
                [{ QTD: 1 }],
                destinatario,
                [],
                [{ IDUSUARIO: 100_001, IDSITE: 'CCE-260325', DSINSTALL: 'Edificio Aurora', IDINSTALL: 88 }],
                [],
            ).search(busca);

            const instalacoes = queries[3];
            const modulockers = queries[4];

            expect(instalacoes.sql).not.toContain('100001');
            expect(instalacoes.parameters[0]).toBe(100_001);
            expect(modulockers.sql).not.toContain('88');
            expect(modulockers.parameters).toEqual([100_001, 88]);
        });

        /**
         * Duas idas ao banco para a pagina inteira, e nao duas por destinatario:
         * a pagina de 15 levava 3 s contra 0,9 s do Delphi.
         */
        it('a pagina inteira sai em cinco consultas, qualquer que seja o tamanho', async () => {
            const tres = [100_001, 100_002, 100_003].map((id) => ({
                IDUSUARIO: id, NMUSUARIO: `M${id}`, TELEFONE: '5511', IDSTAPP: 2, QTD: 0,
            }));

            const { recipients } = await comRespostas(
                [{ QTD: 3 }],
                tres,
                [],
                [
                    { IDUSUARIO: 100_001, IDSITE: 'A', DSINSTALL: 'Site A', IDINSTALL: 88 },
                    { IDUSUARIO: 100_003, IDSITE: 'B', DSINSTALL: 'Site B', IDINSTALL: 99 },
                ],
                [
                    { IDUSUARIO: 100_001, IDINSTALL: 88, IDMCM: 4001, STUSUARIO: 0 },
                    { IDUSUARIO: 100_003, IDINSTALL: 99, IDMCM: 4002, STUSUARIO: 4 },
                ],
            ).search(busca);

            expect(queries).toHaveLength(5);
            expect(recipients.map((r) => r.sites.map((site) => site.siteId))).toEqual([['A'], [], ['B']]);
            expect(recipients[2].sites[0].modulockers[0]).toMatchObject({ modulockerId: '4002', membership: 'pending' });
            expect(queries[4].parameters).toEqual([100_001, 100_002, 100_003, 88, 99]);
        });
    });
});
