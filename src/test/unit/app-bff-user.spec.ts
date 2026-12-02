import { DataSource } from 'typeorm';
import { AppBffUserService } from 'src/common/services/delphi/app-bff/app-bff-user.service';
import {
    AppBffMembership,
    AppBffUserLookup,
} from 'src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface';

/**
 * As consultas deste service **são** o contrato do `GET /clientUserApp` que os
 * dois apps mobile leem, e a especificação delas é o Delphi
 * (`Model/Model.clientUser.pas`: `SQL_CLIENTUSER`, `SQL_MCMLIST`, `SQL_COMPL`).
 *
 * ## Por que as asserções são sobre o recorte da SQL, e não só sobre o mapa
 *
 * Os filtros aqui falham em silêncio. Tirar o `IN (0, 4)` do `SQL_MCMLIST` não
 * quebra nada: a consulta continua rodando, o serviço continua respondendo, e o
 * app passa a mostrar condomínios que o Delphi escondia — ninguém vê erro, só
 * uma lista errada na tela de seleção do síndico. O mesmo vale para os recortes
 * por telefone e por email, que decidem quem consegue se cadastrar.
 *
 * Por isso o dublê captura o SQL emitido e o teste asserta o recorte. Um teste
 * que só conferisse o objeto devolvido passaria com o filtro removido.
 */
describe('AppBffUserService', () => {
    const IDUSUARIO = 100_001;

    let queries: { sql: string; parameters: unknown[] }[];
    let service: AppBffUserService;

    /** Devolve, em ordem, o que cada consulta responde. */
    function comRespostas(...respostas: unknown[][]): AppBffUserService {
        let chamada = 0;

        const dataSource = {
            query: jest.fn(async (sql: string, parameters: unknown[]) => {
                queries.push({ sql, parameters });
                return respostas[chamada++] ?? [];
            }),
        } as unknown as DataSource;

        return new AppBffUserService(dataSource);
    }

    const usuario = {
        IDUSUARIO,
        NMUSUARIO: 'Morador de Teste',
        TELEFONE: '5511999990001',
        TOKEN: 'fcm-token',
        GUID: 'a7f3c1e29b454d688f013e5a7c2d90b41f6c8d0a3b527e94ac61d8f2705b3e4c',
        SYSTEMOP: 'android',
        VERSIONOP: '14',
        OBS: '',
        NOTIFYWPP: 1,
        IDSTAPP: 2,
        FLCADEIRANTE: 0,
        FLRECEIVEINCOMMONBOXES: 1,
    };

    const condo = {
        IDMCM: 4001,
        DSMCM: 'Modulocker Portaria',
        FLUSERADM: 1,
        STUSUARIO: 0,
        IDENDERECO: 7001,
        LOGRADOURO: 'Rua das Flores',
        NUMERO: '123',
        BAIRRO: 'Centro',
        CEP: '12345-678',
        DSCIDADE: 'Sao Paulo',
        UF: 'SP',
        IDSITE: 'site-1',
        DSINSTALL: 'Edificio Aurora',
        ENTREGADOR: 0,
    };

    beforeEach(() => {
        queries = [];
    });

    describe('o recorte que decide o que o app mostra', () => {
        /**
         * O `SQL_MCMLIST` do Delphi lista o vínculo em qualquer estado desde
         * 20/08/2025 (`Model.clientUser.pas:5404`): o app apaga do aparelho o
         * condomínio que chega removido ou bloqueado.
         */
        it('a lista de condominios traz o vinculo em qualquer estado', async () => {
            service = comRespostas([usuario], [condo], []);

            await service.readUser({ lookup: AppBffUserLookup.Id, value: String(IDUSUARIO) });

            expect(queries[1].sql).not.toContain('GU.STUSUARIO, 0) IN');
            expect(queries[1].sql).toContain('WHERE U.IDUSUARIO = @0');
        });

        it('leva o STUSUARIO do vinculo removido e do bloqueado', async () => {
            service = comRespostas([usuario], [
                { ...condo, IDMCM: 4001, STUSUARIO: 2 },
                { ...condo, IDMCM: 4002, STUSUARIO: 3 },
                { ...condo, IDMCM: 4003, STUSUARIO: null },
            ], []);

            const user = await service.readUser({ lookup: AppBffUserLookup.Id, value: String(IDUSUARIO) });

            expect(user.condos.map((item) => item.status)).toEqual([2, 3, 0]);
        });

        /**
         * O `STUSUARIO` da raiz e o `PSW` do `SQL_CLIENTUSER`
         * (`Model.clientUser.pas:5371-5373`): o da conta, e nao o de um vinculo,
         * e a senha de gestao como esta gravada.
         */
        it('le o estado da conta e a senha de gestao do MLUSUARIO', async () => {
            service = comRespostas([{ ...usuario, STUSUARIO: null, SENHA: '1234' }], [
                { ...condo, STUSUARIO: 3 },
            ], []);

            const user = await service.readUser({ lookup: AppBffUserLookup.Id, value: String(IDUSUARIO) });

            expect(queries[0].sql).toContain('U.STUSUARIO, U.SENHA');
            expect(user.accountStatus).toBe(0);
            expect(user.managerPassword).toBe('1234');

            service = comRespostas([{ ...usuario, STUSUARIO: 1, SENHA: null }], [condo], []);

            const outro = await service.readUser({ lookup: AppBffUserLookup.Id, value: String(IDUSUARIO) });

            expect(outro.accountStatus).toBe(1);
            expect(outro.managerPassword).toBe('');
        });

        it('a busca por telefone exige vinculo em estado 0 ou nulo', async () => {
            service = comRespostas([]);

            await service.readUser({ lookup: AppBffUserLookup.Phone, value: '5511999990001' });

            expect(queries[0].sql).toContain('GU.STUSUARIO = 0 OR GU.STUSUARIO IS NULL');
            expect(queries[0].sql).not.toContain('GU.STUSUARIO = 3');
        });

        /** Por email o Delphi aceita tambem o estado 3, e por telefone nao. */
        it('a busca por email aceita tambem o estado 3', async () => {
            service = comRespostas([]);

            await service.readUser({ lookup: AppBffUserLookup.Email, value: 'a@b.com' });

            expect(queries[0].sql).toContain('GU.STUSUARIO = 3');
        });

        /** Por id nao ha filtro de vinculo: e o caminho normal do app. */
        it('a busca por id nao filtra vinculo', async () => {
            service = comRespostas([]);

            await service.readUser({ lookup: AppBffUserLookup.Id, value: String(IDUSUARIO) });

            expect(queries[0].sql).toContain('WHERE U.IDUSUARIO = @0');
            expect(queries[0].sql).not.toContain('GU.STUSUARIO');
        });

        /**
         * A ordem do complemento é o que monta o texto do endereço no app.
         * Sem o `ORDER BY`, "Apto 101 Bloco A" pode virar "Bloco A Apto 101".
         */
        it('o complemento sai na ordem que o condominio define', async () => {
            service = comRespostas([usuario], [condo], []);

            await service.readUser({ lookup: AppBffUserLookup.Id, value: String(IDUSUARIO) });

            expect(queries[2].sql).toContain('ORDER BY TCMC.ORDEM');
        });

        /**
         * O legado guarda o uuid do tipo entre chaves, e o Delphi as recorta em
         * todo lugar onde emite o campo. A tela de cadastro casa o uuid que veio
         * do `ENDECOMPL` com o que veio do `ComplementStandard`; com um lado
         * `{uuid}` e o outro `uuid`, o tipo não é encontrado e o campo deixa de
         * oferecer os valores do condomínio — vira digitação livre, sem erro.
         */
        it('recorta as chaves do uuid do tipo, como o Delphi faz', async () => {
            const complemento = {
                IDCOMPLEMENTO: 9_001,
                IDTIPOCOMPLEMENTO: 1,
                VLCOMPLEMENTO: '101',
                DSCOMPLEMENTO: 'Apartamento',
                UUIDTIPOCOMPLEMENTO: '{0f2c9d76-3a41-4f0e-8b2d-5c1e7a904bb2}',
                ORDEM: 1,
            };

            service = comRespostas([usuario], [condo], [complemento]);

            const lido = await service.readUser({
                lookup: AppBffUserLookup.Id,
                value: String(IDUSUARIO),
            });

            expect(lido.condos[0].complements[0].kindUuid)
                .toBe('0f2c9d76-3a41-4f0e-8b2d-5c1e7a904bb2');
        });

        /**
         * Telefone repetido em `MLUSUARIO` acontece, e o app lê sempre o
         * primeiro item da resposta. Sem ordem, a linha que volta é a que o
         * banco escolher — e o morador exibido muda de uma chamada para outra,
         * sem erro em lugar nenhum.
         */
        it('devolve o primeiro usuario cadastrado com aquele telefone', async () => {
            service = comRespostas([usuario], [condo], []);

            await service.readUser({
                lookup: AppBffUserLookup.Phone,
                value: '5511999990001',
            });

            expect(queries[0].sql).toContain('ORDER BY U.IDUSUARIO ASC');
        });

        it('nao interpola valor na SQL, mesmo vindo de busca por texto', async () => {
            service = comRespostas([]);

            await service.readUser({ lookup: AppBffUserLookup.Phone, value: "'; DROP TABLE --" });

            expect(queries[0].sql).not.toContain('DROP TABLE');
            expect(queries[0].parameters).toContain("'; DROP TABLE --");
        });
    });

    describe('o que sai para o ews044', () => {
        it('traduz as flags do legado para booleano', async () => {
            service = comRespostas([usuario], [condo], []);

            const user = await service.readUser({
                lookup: AppBffUserLookup.Id,
                value: String(IDUSUARIO),
            });

            expect(user.hasAccessibility).toBe(false);
            expect(user.receiveOnRegularBoxes).toBe(true);
            expect(user.notifyWhatsapp).toBe(true);
            expect(user.condos[0].isManager).toBe(true);
            expect(user.condos[0].isCourier).toBe(false);
        });

        /** `3` e iFood e correio: achatar em booleano esconde a aba de correios do sindico. */
        it('leva o ENTREGADOR com o valor, como o Delphi', async () => {
            service = comRespostas([usuario], [{ ...condo, ENTREGADOR: 3 }], []);

            const user = await service.readUser({
                lookup: AppBffUserLookup.Id,
                value: String(IDUSUARIO),
            });

            expect(user.condos[0].courierMode).toBe(3);
        });

        /** O `APPSTATUS` do Delphi e o `IDSTAPP` (`Model.clientUser.pas:5531`). */
        it('leva o IDSTAPP como estado do app', async () => {
            service = comRespostas([usuario], [condo], []);

            const user = await service.readUser({ lookup: AppBffUserLookup.Id, value: String(IDUSUARIO) });

            expect(user.appStatus).toBe(2);
        });

        /** 4 é o vínculo pendente de aprovação do síndico; 0 é o ativo. */
        it('distingue vinculo pendente de ativo', async () => {
            service = comRespostas([usuario], [{ ...condo, STUSUARIO: 4 }], []);

            const user = await service.readUser({
                lookup: AppBffUserLookup.Id,
                value: String(IDUSUARIO),
            });

            expect(user.condos[0].membership).toBe(AppBffMembership.Pending);
        });

        it('devolve os identificadores do legado em texto', async () => {
            service = comRespostas([usuario], [condo], []);

            const user = await service.readUser({
                lookup: AppBffUserLookup.Id,
                value: String(IDUSUARIO),
            });

            expect(user.id).toBe('100001');
            expect(user.condos[0].modulockerId).toBe('4001');
            expect(user.condos[0].siteId).toBe('site-1');
            expect(user.condos[0].addressId).toBe('7001');
        });

        it('entrega a chave do aparelho, que e o que abre a senha de retirada', async () => {
            service = comRespostas([usuario], [condo], []);

            const user = await service.readUser({
                lookup: AppBffUserLookup.Id,
                value: String(IDUSUARIO),
            });

            expect(user.deviceKey).toMatch(/^[0-9a-f]{64}$/);
        });

        /**
         * Nulo do banco vira string vazia, e não `null`: vários campos do
         * contrato do app não toleram nulo e derrubam o parse do Dart.
         */
        it('campo nulo no banco sai como vazio, nunca nulo', async () => {
            service = comRespostas(
                [{ ...usuario, NMUSUARIO: null, OBS: null, GUID: null }],
                [{ ...condo, DSMCM: null, CEP: null }],
                [],
            );

            const user = await service.readUser({
                lookup: AppBffUserLookup.Id,
                value: String(IDUSUARIO),
            });

            expect(user.name).toBe('');
            expect(user.notes).toBe('');
            expect(user.deviceKey).toBe('');
            expect(user.condos[0].modulockerDescription).toBe('');
            expect(user.condos[0].zipCode).toBe('');
        });

        /**
         * Não encontrar não é erro: o ews044 pergunta as duas plataformas em
         * paralelo, e o normal é uma delas não conhecer o usuário.
         */
        it('devolve nulo quando o legado nao conhece o usuario', async () => {
            service = comRespostas([]);

            await expect(
                service.readUser({ lookup: AppBffUserLookup.Id, value: '999' }),
            ).resolves.toBeNull();
        });

        it('usuario sem condominio no recorte devolve lista vazia', async () => {
            service = comRespostas([usuario], []);

            const user = await service.readUser({
                lookup: AppBffUserLookup.Id,
                value: String(IDUSUARIO),
            });

            expect(user.condos).toEqual([]);
        });
    });
});
