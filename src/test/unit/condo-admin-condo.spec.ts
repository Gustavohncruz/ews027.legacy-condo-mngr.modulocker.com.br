import { DataSource } from 'typeorm';
import {
    CondoAdminCondoNotFoundError,
    CondoAdminCondoRefusedError,
    CondoAdminCondoService,
} from 'src/common/services/delphi/condo-admin/condo-admin-condo.service';

/**
 * O cadastro dos condomínios do legado.
 *
 * ## O que precisa estar travado
 *
 * **O escopo do gestor não sai do corpo da requisição.** Gestor sem condomínio
 * vê página vazia; condomínio fora do escopo é "não encontrado", e nada é
 * escrito.
 *
 * **O `UPDATE` leva só as colunas que vieram no corpo.** Os gatilhos de
 * `MLMCM` e `MLINSTALL` disparam por coluna presente no `SET`: gravar a ficha
 * inteira a cada alteração pediria ao equipamento que relesse a memória e
 * reenviaria os usuários sem motivo.
 */
describe('Cadastro dos condomínios do legado', () => {

    const CONDO_A = 'aaaaaaaa-0000-4000-8000-000000000001';
    const CONDO_B = 'bbbbbbbb-0000-4000-8000-000000000002';
    const MCM_A = 'dddddddd-0000-4000-8000-000000000004';

    let consultas: { sql: string; params: unknown[] }[];
    let respostas: Array<[RegExp, (params: unknown[]) => unknown]>;
    let dataSource: { query: jest.Mock; transaction: jest.Mock };
    let service: CondoAdminCondoService;

    const responde = (padrao: RegExp, resposta: (params: unknown[]) => unknown) =>
        respostas.unshift([padrao, resposta]);

    const escritas = () => consultas.filter((c) => /^\s*(INSERT|UPDATE)/.test(c.sql));

    beforeEach(() => {

        consultas = [];
        respostas = [];

        const executa = jest.fn(async (sql: string, params: unknown[] = []) => {

            consultas.push({ sql, params });

            for (const [padrao, resposta] of respostas)
                if (padrao.test(sql)) return resposta(params);

            return [];
        });

        dataSource = {
            query: executa,
            transaction: jest.fn(async (work: (tx: unknown) => Promise<unknown>) => work({ query: executa })),
        };

        service = new CondoAdminCondoService(dataSource as unknown as DataSource);

        responde(/FROM MLINSTALL I[\s\S]*UUIDINSTALL\)\) = @0/, () => [
            { IDINSTALL: 61, IDOWNER: 71, id: CONDO_A, IDSITE: 'SITE-A', DSINSTALL: 'CONDOMINIO A', RAZAOSOCIAL: 'A LTDA', CNPJ: '11111111000111' },
        ]);
        responde(/SELECT IDMCM, IDENDERECO FROM MLMCM/, () => [{ IDMCM: 601, IDENDERECO: 6100 }]);
        responde(/FROM MLCIDADE WITH\(NOLOCK\) WHERE IDCIDADE/, () => [{ found: 1 }]);
    });

    describe('escopo', () => {

        it('gestor sem condomínio vê página vazia sem consultar a base', async () => {

            const pagina = await service.search({}, []);

            expect(pagina.data).toEqual([]);
            expect(consultas).toHaveLength(0);
        });

        it('impõe os condomínios da sessão na busca', async () => {

            await service.search({ search: 'jardim' }, [CONDO_A, CONDO_B]);

            const [busca] = consultas;
            expect(busca.sql).toMatch(/UUIDINSTALL\)\) IN \(@2, @3\)/);
            expect(busca.params).toEqual([0, 20, CONDO_A, CONDO_B, '%jardim%']);
        });

        it('condomínio fora do escopo não é alterado', async () => {

            respostas = [];

            await expect(service.updateCondo(CONDO_B, { description: 'X' }, [CONDO_A]))
                .rejects.toBeInstanceOf(CondoAdminCondoNotFoundError);
            expect(escritas()).toHaveLength(0);
        });

        it('modulocker de outro condomínio não é alterado', async () => {

            respostas = respostas.filter(([padrao]) => !padrao.test('SELECT IDMCM, IDENDERECO FROM MLMCM'));

            await expect(service.updateModulocker(CONDO_A, MCM_A, { description: 'X' }, [CONDO_A]))
                .rejects.toBeInstanceOf(CondoAdminCondoNotFoundError);

            const busca = consultas.find((c) => /SELECT IDMCM, IDENDERECO/.test(c.sql));
            expect(busca.params).toEqual([61, MCM_A]);
            expect(escritas()).toHaveLength(0);
        });
    });

    describe('busca', () => {

        it('pagina com o limite da tela e o total da consulta', async () => {

            responde(/COUNT\(\*\) OVER/, () => [
                { id: CONDO_A, IDSITE: 'SITE-A', DSINSTALL: 'CONDOMINIO A', RAZAOSOCIAL: 'A LTDA', CNPJ: '1', mcmCount: 2, total: 7 },
            ]);

            const pagina = await service.search({ offset: 5, limit: 500 }, undefined);

            expect(consultas[0].params.slice(0, 2)).toEqual([5, 100]);
            expect(pagina.info).toEqual({ total: 7, size: 1, offset: 5, limit: 100 });
            expect(pagina.data[0]).toEqual({
                id: CONDO_A, site: 'SITE-A', description: 'CONDOMINIO A', razaoSocial: 'A LTDA', cnpj: '1', mcmCount: 2,
            });
        });
    });

    describe('alteração do condomínio', () => {

        it('grava só as colunas enviadas, no MLINSTALL e no MLOWNER', async () => {

            await service.updateCondo(CONDO_A, { description: 'NOVO NOME', cnpj: '11.111.111/0001-11' }, [CONDO_A]);

            const [install, owner] = escritas();
            expect(install.sql).toMatch(/UPDATE MLINSTALL SET DSINSTALL = @0 WHERE IDINSTALL = @1/);
            expect(install.params).toEqual(['NOVO NOME', 61]);
            expect(owner.sql).toMatch(/UPDATE MLOWNER SET CNPJ = @0 WHERE IDOWNER = @1/);
            expect(owner.params).toEqual(['11111111000111', 71]);
        });

        it('corpo vazio não escreve nada', async () => {

            await service.updateCondo(CONDO_A, {}, [CONDO_A]);

            expect(escritas()).toHaveLength(0);
        });

        it('aceita o CNPJ alfanumérico, como a base já tem', async () => {

            await service.updateCondo(CONDO_A, { cnpj: 'owunl31i000170' }, [CONDO_A]);

            expect(escritas()[0].params).toEqual(['OWUNL31I000170', 71]);
        });

        it.each(['123', '11111111000AB', 'AAAAAAAAAAAAAA'])('recusa o CNPJ %s', async (cnpj) => {

            await expect(service.updateCondo(CONDO_A, { cnpj }, [CONDO_A]))
                .rejects.toBeInstanceOf(CondoAdminCondoRefusedError);
            expect(escritas()).toHaveLength(0);
        });
    });

    describe('alteração do modulocker', () => {

        it('grava só as colunas enviadas, com os indicadores em 0 e 1', async () => {

            await service.updateModulocker(CONDO_A, MCM_A, {
                blockHandicap: true, automaticApprove: false, latitude: -23.55, longitude: -46.63,
            }, [CONDO_A]);

            const [mcm] = escritas();
            expect(mcm.sql).toMatch(/UPDATE MLMCM SET APROVACAOAUTOMATICA = @0, FLBLOCKCADEIRANTE = @1, LAT = @2, LON = @3 WHERE IDMCM = @4/);
            expect(mcm.params).toEqual([0, 1, -23.55, -46.63, 601]);
        });

        it('altera o endereço no registro do próprio modulocker', async () => {

            await service.updateModulocker(CONDO_A, MCM_A, { address: { zipCode: '01001-000', cityId: 1 } }, [CONDO_A]);

            const [endereco] = escritas();
            expect(endereco.sql).toMatch(/UPDATE MLENDERECO SET CEP = @0, IDCIDADE = @1 WHERE IDENDERECO = @2/);
            expect(endereco.params).toEqual(['01001000', 1, 6100]);
            expect(escritas().some((c) => /UPDATE MLMCM/.test(c.sql))).toBe(false);
        });

        it('sem endereço, cria um e liga ao modulocker', async () => {

            responde(/SELECT IDMCM, IDENDERECO FROM MLMCM/, () => [{ IDMCM: 601, IDENDERECO: null }]);
            responde(/INSERT INTO MLENDERECO/, () => [{ IDENDERECO: 9000 }]);

            await service.updateModulocker(CONDO_A, MCM_A, { address: { street: 'RUA A', cityId: 1 } }, [CONDO_A]);

            const [insercao, mcm] = escritas();
            expect(insercao.params).toEqual(['RUA A', 1]);
            expect(mcm.sql).toMatch(/UPDATE MLMCM SET IDENDERECO = @0 WHERE IDMCM = @1/);
            expect(mcm.params).toEqual([9000, 601]);
        });

        it('sem endereço e sem cidade, recusa', async () => {

            responde(/SELECT IDMCM, IDENDERECO FROM MLMCM/, () => [{ IDMCM: 601, IDENDERECO: null }]);

            await expect(service.updateModulocker(CONDO_A, MCM_A, { address: { street: 'RUA A' } }, [CONDO_A]))
                .rejects.toBeInstanceOf(CondoAdminCondoRefusedError);
            expect(escritas()).toHaveLength(0);
        });

        it('recusa cidade que a base não conhece', async () => {

            responde(/FROM MLCIDADE WITH\(NOLOCK\) WHERE IDCIDADE/, () => []);

            await expect(service.updateModulocker(CONDO_A, MCM_A, { address: { cityId: 999 } }, [CONDO_A]))
                .rejects.toThrow('Cidade não localizada');
            expect(escritas()).toHaveLength(0);
        });

        it.each([
            ['latitude fora do globo', { latitude: 91 }],
            ['longitude fora do globo', { longitude: -181 }],
            ['validade do CAHTA zerada', { cahtaValidityMinutes: 0 }],
            ['indicador que não é booleano', { blockHandicap: 1 as unknown as boolean }],
            ['descrição maior que a coluna', { description: 'x'.repeat(51) }],
            ['CEP curto', { address: { zipCode: '0100' } }],
        ])('recusa %s', async (_, changes) => {

            await expect(service.updateModulocker(CONDO_A, MCM_A, changes, [CONDO_A]))
                .rejects.toBeInstanceOf(CondoAdminCondoRefusedError);
            expect(escritas()).toHaveLength(0);
        });
    });
});
