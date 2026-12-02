import { createHash } from 'crypto';
import { DataSource } from 'typeorm';
import {
    AppBffAppPermissionService,
    AppPermissionInactiveError,
    AppPermissionInstallError,
    AppPermissionPhoneError,
} from 'src/common/services/delphi/app-bff/app-bff-app-permission.service';

/**
 * A permissao de usar o app, reproduzindo `TUserAdd.New` e `TUserAdd.Block`
 * (`Model.clientUser.pas:8393` e `:8274`).
 *
 * ## O que precisa estar travado
 *
 * **Retirar suspende, e nao apaga.** `STUSUARIO = 3` guarda o historico do
 * morador naquele condominio e deixa conceder de novo reativar. Apagar o
 * vinculo perderia o que ele ja recebeu ali.
 *
 * **Conceder alcanca o condominio inteiro.** Uma instalacao tem varios
 * modulockers, e o Delphi percorre todos, vinculando um grupo so em cada —
 * dar permissao num equipamento so deixaria o gestor sem acesso aos outros.
 *
 * **`isManager` vira `FLUSERADM`**, e e o que separa gestor de destinatario.
 * Trocar os dois faz um morador comum administrar o predio.
 */
describe('AppBffAppPermissionService', () => {

    const TELEFONE = '5511999990001';
    /**
     * Um GUID de verdade: `MLINSTALL.UUIDINSTALL` e `uniqueidentifier`, e texto
     * fora do formato e recusado antes da consulta.
     */
    const INSTALACAO = 'BA0D25CB-154E-4C83-A55B-EBF86D1D4B41';

    let dataSource: { query: jest.Mock };
    let service: AppBffAppPermissionService;
    /** O `IDUSUARIO` da conta do telefone na plataforma nova; `0` quando nao ha. */
    let idDaConta: number;

    beforeEach(() => {
        idDaConta = 0;
    });
    let executadas: { sql: string; params: unknown[] }[];

    const comBanco = (
        morador: unknown,
        vinculo: unknown,
        grupos = [10, 20],
        opcoes: { endereco?: boolean; instalacao?: Record<string, unknown>[]; topo?: number } = {},
    ) => {
        executadas = [];
        dataSource = {
            query: jest.fn(async (sql: string, params: unknown[] = []) => {
                executadas.push({ sql, params });
                if (sql.includes('ORDER BY U.IDUSUARIO DESC')) {
                    return opcoes.topo ? [{ IDGRUPOUSUARIO: opcoes.topo }] : [];
                }
                if (sql.includes('MLINSTALL')) {
                    return opcoes.instalacao
                        ?? grupos.map((id) => ({ IDMCM: 1378, STMCM: 0, IDGRUPOUSUARIO: id }));
                }
                if (sql.includes('MLUSUARIOADMACESSO')) return undefined;
                if (sql.includes('FROM MLUSUARIO_MLENDERECO')) {
                    return opcoes.endereco ? [{ IDENDERECO: 555 }] : [];
                }
                if (sql.includes('INSERT INTO MLUSUARIO (')) {
                    return [{ ID: 4242, UUIDUSUARIO: 'C0FFEE00-0000-4000-8000-000000004242' }];
                }
                if (sql.includes('FROM MLUSUARIO')) return morador ? [morador] : [];
                if (sql.includes('FROM MLGRUPOUSUARIO_MLUSUARIO')) return vinculo ? [vinculo] : [];
                if (sql.includes('FROM MLMCM M')) {
                    return [{
                        LOGRADOURO: 'RUA A', NUMERO: '10', BAIRRO: 'CENTRO',
                        CEP: '01000000', IDCIDADE: 3550308,
                    }];
                }
                if (sql.includes('INSERT INTO MLENDERECO')) return [{ ID: 777 }];
                if (sql.includes('FROM MLMCM_MLTIPOCOMPLEMENTO')) {
                    return [{ IDTIPOCOMPLEMENTO: 1, ORDEM: 1 }, { IDTIPOCOMPLEMENTO: 2, ORDEM: 2 }];
                }
                return undefined;
            }),
        };
        service = new AppBffAppPermissionService(
            dataSource as unknown as DataSource,
            { accountOwnerOf: jest.fn(async () => idDaConta) } as any,
        );
        return service;
    };

    const sqlDe = (trecho: string) => executadas.find((e) => e.sql.includes(trecho));

    describe('conceder', () => {

        it('alcanca todos os modulockers da instalacao, um grupo em cada', async () => {
            await comBanco({ IDUSUARIO: 900 }, { IDUSUARIO: 900 }, [10, 20], {
                instalacao: [
                    { IDMCM: 1378, STMCM: 0, IDGRUPOUSUARIO: 10 },
                    { IDMCM: 1378, STMCM: 0, IDGRUPOUSUARIO: 11 },
                    { IDMCM: 1379, STMCM: 0, IDGRUPOUSUARIO: 20 },
                ],
            }).grant({ name: 'Fulano', phone: TELEFONE, installRef: INSTALACAO, isManager: false });

            const atualizacoes = executadas.filter((e) =>
                e.sql.includes('UPDATE MLGRUPOUSUARIO_MLUSUARIO'));

            expect(atualizacoes.map((e) => e.params.slice(0, 2))).toEqual([[900, 10], [900, 20]]);
        });

        /**
         * O `TOP 1` do `SQL_CLIENTUSER` do `TUserAdd.New`: grupos do modulocker
         * com vinculo, o morador em `LEFT JOIN`, `ORDER BY U.IDUSUARIO DESC`.
         */
        it('o grupo e o do TOP 1 do Delphi, perguntado por modulocker e morador', async () => {
            await comBanco({ IDUSUARIO: 900 }, { IDUSUARIO: 900 }, [10, 11], { topo: 11 })
                .grant({ name: 'Fulano', phone: TELEFONE, installRef: INSTALACAO, isManager: false });

            const topo = sqlDe('ORDER BY U.IDUSUARIO DESC');
            expect(topo?.sql).toContain('SELECT TOP 1 GRUS.IDGRUPOUSUARIO');
            expect(topo?.sql).toContain('JOIN MLGRUPOUSUARIO_MLUSUARIO GU');
            expect(topo?.sql).toContain('LEFT JOIN MLUSUARIO U');
            expect(topo?.sql).toContain('ON ( U.IDUSUARIO = GU.IDUSUARIO AND U.IDUSUARIO = @1 )');
            expect(topo?.params).toEqual([1378, 900]);

            const vinculos = executadas.filter((e) => e.sql.includes('MLGRUPOUSUARIO_MLUSUARIO')
                && !e.sql.includes('ORDER BY U.IDUSUARIO DESC'));
            expect(vinculos.every((e) => e.params[1] === 11)).toBe(true);
        });

        it('o modulocker sem grupo com vinculo usa o primeiro grupo dele', async () => {
            await comBanco({ IDUSUARIO: 900 }, null, [10, 11])
                .grant({ name: 'Fulano', phone: TELEFONE, installRef: INSTALACAO, isManager: false });

            const insercoes = executadas.filter((e) => e.sql.includes('INSERT INTO MLGRUPOUSUARIO_MLUSUARIO'));
            expect(insercoes.map((e) => e.params[1])).toEqual([10]);
        });

        it('gestor entra com FLUSERADM 1, destinatario com 0', async () => {
            await comBanco({ IDUSUARIO: 900 }, { IDUSUARIO: 900 })
                .grant({ name: 'Fulano', phone: TELEFONE, installRef: INSTALACAO, isManager: true });

            const atualizacao = sqlDe('UPDATE MLGRUPOUSUARIO_MLUSUARIO');

            expect(atualizacao?.params).toEqual([900, 10, 0, 7, 1]);
        });

        /** `TUserAdd.New`: `FLMANAGEMENTAPP` recebe o `FLUSERADM` (`Model.clientUser.pas:9534`). */
        it('o app de gestao segue o FLUSERADM, na reativacao e no vinculo novo', async () => {
            await comBanco({ IDUSUARIO: 900 }, { IDUSUARIO: 900 })
                .grant({ name: 'Fulano', phone: TELEFONE, installRef: INSTALACAO, isManager: true });

            expect(sqlDe('UPDATE MLGRUPOUSUARIO_MLUSUARIO')?.sql).toContain('FLMANAGEMENTAPP = @4');

            await comBanco({ IDUSUARIO: 900 }, null)
                .grant({ name: 'Fulano', phone: TELEFONE, installRef: INSTALACAO, isManager: true });

            expect(sqlDe('INSERT INTO MLGRUPOUSUARIO_MLUSUARIO')?.sql).toContain('FLMANAGEMENTAPP');
        });

        it('morador que nao existe e criado', async () => {
            await comBanco(null, null)
                .grant({ name: 'Fulano', phone: TELEFONE, installRef: INSTALACAO, isManager: false });

            expect(sqlDe('INSERT INTO MLUSUARIO')).toBeDefined();
        });

        /**
         * O `INSERENEWUSER` do `TUserAdd.New` (`Model.clientUser.pas:9314`).
         * Sem o `ADDTOKEN` o login com `newuser: 1` nao acha o morador (403).
         */
        it('o morador novo nasce com codigo, ADDTOKEN, GUID e o modulocker de origem', async () => {
            await comBanco(null, null)
                .grant({ name: 'Fulano', phone: TELEFONE, installRef: INSTALACAO, isManager: false });

            const insercao = sqlDe('INSERT INTO MLUSUARIO (');
            expect(insercao?.sql).toMatch(
                /\(\s*NMUSUARIO, TELEFONE, ADDTOKEN, DTTOKEN, IDPARENTMCM, TOKENEMERGENCIAL, GUID, IDREST\s*\)/,
            );
            expect(insercao?.sql).toContain('GETUTCDATE()');

            const [telefone, nome, addToken, idParentMcm, codigo, guid, idRest] =
                insercao?.params as [string, string, string, number, string, string, number];

            expect(telefone).toBe(TELEFONE);
            expect(nome).toBe('FULANO');
            expect(codigo).toMatch(/^[0-8]{6}$/);
            expect(addToken).toBe(createHash('sha256').update(`${TELEFONE}${codigo}`).digest('hex'));
            expect(idParentMcm).toBe(1378);
            expect(guid).toMatch(/^[0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12}$/);
            expect(idRest).toBe(7);
        });

        /**
         * A resposta do `TUserAdd.New` leva o `UUIDUSUARIO` do morador
         * (`Model.clientUser.pas:9703-9705`), o criado ou o achado pelo telefone.
         */
        it('devolve o UUIDUSUARIO do morador criado', async () => {
            const resposta = await comBanco(null, null)
                .grant({ name: 'Fulano', phone: TELEFONE, installRef: INSTALACAO, isManager: false });

            expect(resposta).toEqual({ idUsuario: 4242, uuidUsuario: 'C0FFEE00-0000-4000-8000-000000004242' });
            expect(sqlDe('INSERT INTO MLUSUARIO (')?.sql)
                .toContain('SELECT IDUSUARIO AS ID, UUIDUSUARIO FROM MLUSUARIO WHERE IDUSUARIO = SCOPE_IDENTITY()');
        });

        it('devolve o UUIDUSUARIO do morador que ja existia', async () => {
            const resposta = await comBanco(
                { IDUSUARIO: 900, UUIDUSUARIO: 'AAAAAAAA-0000-4000-8000-000000000900' }, { IDUSUARIO: 900 },
            ).grant({ name: 'Fulano', phone: TELEFONE, installRef: INSTALACAO, isManager: false });

            expect(resposta).toEqual({ idUsuario: 900, uuidUsuario: 'AAAAAAAA-0000-4000-8000-000000000900' });
            expect(sqlDe('SELECT TOP 1 IDUSUARIO, UUIDUSUARIO FROM MLUSUARIO')).toBeDefined();
        });

        /** `INSERT_MLGRUPOUSUARIO` (`Model.clientUser.pas:9405`) nao grava `STUSUARIO`. */
        it('o vinculo novo nasce com STUSUARIO nulo, e o existente volta a 0', async () => {
            await comBanco({ IDUSUARIO: 900 }, null)
                .grant({ name: 'Fulano', phone: TELEFONE, installRef: INSTALACAO, isManager: false });

            const insercao = sqlDe('INSERT INTO MLGRUPOUSUARIO_MLUSUARIO');
            expect(insercao?.sql).not.toContain('STUSUARIO');
            expect(insercao?.params).toEqual([900, 10, 7, 0]);

            await comBanco({ IDUSUARIO: 900 }, { IDUSUARIO: 900 })
                .grant({ name: 'Fulano', phone: TELEFONE, installRef: INSTALACAO, isManager: false });

            expect(sqlDe('UPDATE MLGRUPOUSUARIO_MLUSUARIO')?.params).toEqual([900, 10, 0, 7, 0]);
        });

        /** Conceder de novo a quem foi suspenso e o caso comum: troca de sindico. */
        it('reativa o cadastro que estava inativo', async () => {
            await comBanco({ IDUSUARIO: 900 }, { IDUSUARIO: 900 })
                .grant({ name: 'Fulano', phone: TELEFONE, installRef: INSTALACAO, isManager: false });

            expect(sqlDe('UPDATE MLUSUARIO SET STUSUARIO')).toBeDefined();
        });
    });

    /**
     * O endereco que o `TUserAdd.New` grava quando o vinculo e novo
     * (`Model.clientUser.pas:9584-9628`). Sem `MLUSUARIO_MLENDERECO` a leitura
     * do usuario nao lista o modulocker e o app do sindico recebe `MCMLIST`
     * vazio.
     */
    describe('endereco do morador no modulocker', () => {

        const todas = (trecho: string) => executadas.filter((e) => e.sql.includes(trecho));

        it('vinculo novo cria endereco, complementos por tipo e MLUSUARIO_MLENDERECO', async () => {
            await comBanco({ IDUSUARIO: 900 }, null)
                .grant({ name: 'Fulano', phone: TELEFONE, installRef: INSTALACAO, isManager: false });

            expect(todas('INSERT INTO MLENDERECO')).toHaveLength(1);
            expect(sqlDe('INSERT INTO MLENDERECO')?.params)
                .toEqual(['RUA A', '10', 'CENTRO', '01000000', 3550308]);

            const complementos = todas('INSERT INTO MLCOMPLEMENTO');
            expect(complementos.map((c) => c.params)).toEqual([[777, 1, 7], [777, 2, 7]]);

            expect(sqlDe('INSERT INTO MLUSUARIO_MLENDERECO')?.params).toEqual([777, 900, 1378]);
        });

        it('o vinculo vem antes do endereco, como no Delphi', async () => {
            await comBanco({ IDUSUARIO: 900 }, null)
                .grant({ name: 'Fulano', phone: TELEFONE, installRef: INSTALACAO, isManager: false });

            const ordem = (trecho: string) => executadas.findIndex((e) => e.sql.includes(trecho));

            expect(ordem('INSERT INTO MLGRUPOUSUARIO_MLUSUARIO'))
                .toBeLessThan(ordem('INSERT INTO MLENDERECO'));
            expect(ordem('INSERT INTO MLCOMPLEMENTO'))
                .toBeLessThan(ordem('INSERT INTO MLUSUARIO_MLENDERECO'));
        });

        it('um endereco por modulocker, e nao por grupo', async () => {
            await comBanco({ IDUSUARIO: 900 }, null, [10, 20], {
                instalacao: [
                    { IDMCM: 1378, STMCM: 0, IDGRUPOUSUARIO: 10 },
                    { IDMCM: 1378, STMCM: 0, IDGRUPOUSUARIO: 11 },
                    { IDMCM: 1379, STMCM: 0, IDGRUPOUSUARIO: 20 },
                ],
            }).grant({ name: 'Fulano', phone: TELEFONE, installRef: INSTALACAO, isManager: false });

            expect(todas('INSERT INTO MLUSUARIO_MLENDERECO').map((e) => e.params[2]))
                .toEqual([1378, 1379]);
            expect(todas('INSERT INTO MLGRUPOUSUARIO_MLUSUARIO')).toHaveLength(2);
        });

        it('vinculo existente com endereco nao cria nada novo', async () => {
            await comBanco({ IDUSUARIO: 900 }, { IDUSUARIO: 900 }, [10, 20], { endereco: true })
                .grant({ name: 'Fulano', phone: TELEFONE, installRef: INSTALACAO, isManager: false });

            expect(sqlDe('INSERT INTO MLGRUPOUSUARIO_MLUSUARIO')).toBeUndefined();
            expect(sqlDe('INSERT INTO MLENDERECO')).toBeUndefined();
            expect(sqlDe('INSERT INTO MLCOMPLEMENTO')).toBeUndefined();
            expect(sqlDe('INSERT INTO MLUSUARIO_MLENDERECO')).toBeUndefined();
        });

        /** O Delphi so cria o endereco com o vinculo novo (`IDUSUARIO_GRUPO = 0`). */
        it('vinculo existente sem endereco continua sem, como no Delphi', async () => {
            await comBanco({ IDUSUARIO: 900 }, { IDUSUARIO: 900 }, [10, 20], { endereco: false })
                .grant({ name: 'Fulano', phone: TELEFONE, installRef: INSTALACAO, isManager: true });

            expect(sqlDe('INSERT INTO MLGRUPOUSUARIO_MLUSUARIO')).toBeUndefined();
            expect(sqlDe('INSERT INTO MLENDERECO')).toBeUndefined();
            expect(sqlDe('INSERT INTO MLCOMPLEMENTO')).toBeUndefined();
            expect(sqlDe('INSERT INTO MLUSUARIO_MLENDERECO')).toBeUndefined();
        });
    });

    /** `UPDATEMLUSUARIOADMACESSO` e `DELETEMLUSUARIOADMACESSO` (`Model.clientUser.pas:9632-9647`). */
    describe('janela de acesso de gestao', () => {

        const janelas = () => executadas.filter((e) => e.sql.includes('MLUSUARIOADMACESSO'));

        it('sindico ganha os sete dias, o dia inteiro, no grupo do vinculo', async () => {
            await comBanco({ IDUSUARIO: 900 }, { IDUSUARIO: 900 }, [10, 20], { endereco: true })
                .grant({ name: 'Fulano', phone: TELEFONE, installRef: INSTALACAO, isManager: true });

            expect(janelas().map((e) => e.params)).toEqual([[900, 10]]);

            const [janela] = janelas();
            expect(janela.sql).toContain('IF NOT EXISTS');
            expect(janela.sql).toContain('INSERT INTO MLUSUARIOADMACESSO');
            for (const dia of [1, 2, 3, 4, 5, 6, 7]) {
                expect(janela.sql).toContain(`( @0, @1, ${dia}, '00:00', '23:59' )`);
            }
            expect(janela.sql).not.toContain('DELETE');
        });

        it('quem nao e sindico perde a janela', async () => {
            await comBanco({ IDUSUARIO: 900 }, { IDUSUARIO: 900 }, [10, 20], { endereco: true })
                .grant({ name: 'Fulano', phone: TELEFONE, installRef: INSTALACAO, isManager: false });

            expect(janelas().map((e) => e.params)).toEqual([[900, 10]]);
            expect(janelas().every((e) => e.sql.includes('DELETE FROM MLUSUARIOADMACESSO'))).toBe(true);
            expect(janelas().some((e) => e.sql.includes('INSERT'))).toBe(false);
        });
    });

    /** A regra `MCMInativo` do `TUserAdd.New` (`Model.clientUser.pas:9495`). */
    describe('modulocker inativo', () => {

        it('pula o inativo que vem antes do primeiro ativo', async () => {
            await comBanco({ IDUSUARIO: 900 }, null, [], {
                instalacao: [
                    { IDMCM: 1377, STMCM: 1, IDGRUPOUSUARIO: 9 },
                    { IDMCM: 1378, STMCM: 0, IDGRUPOUSUARIO: 10 },
                ],
            }).grant({ name: 'Fulano', phone: TELEFONE, installRef: INSTALACAO, isManager: false });

            expect(executadas
                .filter((e) => e.sql.includes('INSERT INTO MLGRUPOUSUARIO_MLUSUARIO'))
                .map((e) => e.params[1])).toEqual([10]);
        });

        it('nenhum ativo e o 409 do Delphi, sem escrita', async () => {
            await expect(comBanco({ IDUSUARIO: 900 }, null, [], {
                instalacao: [{ IDMCM: 1377, STMCM: 1, IDGRUPOUSUARIO: 9 }],
            }).grant({ name: 'Fulano', phone: TELEFONE, installRef: INSTALACAO, isManager: false }))
                .rejects.toBeInstanceOf(AppPermissionInactiveError);

            expect(executadas.some((e) => /INSERT|UPDATE|DELETE/.test(e.sql))).toBe(false);
        });
    });

    describe('retirar', () => {

        /**
         * No legado o mesmo telefone tem uma linha por destinatario da conta da
         * plataforma nova; a permissao sai da linha que o app carrega, e nao da
         * do ultimo destinatario sincronizado.
         */
        it('com conta na plataforma nova, o empate e da linha da conta', async () => {
            idDaConta = 83796;

            await comBanco({ IDUSUARIO: 83796 }, { IDUSUARIO: 83796 })
                .revoke({ phone: TELEFONE, installRef: INSTALACAO });

            const busca = executadas.find((e) => e.sql.includes('FROM MLUSUARIO WITH(NOLOCK) WHERE TELEFONE = @0'));

            expect(busca?.sql).toContain('ORDER BY CASE WHEN IDUSUARIO = @1 THEN 0 ELSE 1 END, IDUSUARIO DESC');
            expect(busca?.params).toEqual([TELEFONE, 83796]);
        });

        it('suspende o vinculo, e nao o apaga', async () => {
            await comBanco({ IDUSUARIO: 900 }, { IDUSUARIO: 900 })
                .revoke({ phone: TELEFONE, installRef: INSTALACAO });

            const atualizacao = sqlDe('UPDATE MLGRUPOUSUARIO_MLUSUARIO');

            expect(atualizacao?.sql).toContain('SET STUSUARIO = @2');
            expect(atualizacao?.sql).toContain('FLMANAGEMENTAPP = 0');
            expect(atualizacao?.params).toEqual([900, 10, 3, 7]);
            expect(executadas.some((e) => e.sql.includes('DELETE'))).toBe(false);
        });

        it('telefone sem cadastro e recusado', async () => {
            await expect(
                comBanco(null, null).revoke({ phone: TELEFONE, installRef: INSTALACAO }),
            ).rejects.toBeInstanceOf(AppPermissionPhoneError);
        });
    });

    describe('o que e recusado antes de tocar no banco', () => {

        it('sem condominio', async () => {
            await expect(
                comBanco(null, null).revoke({ phone: TELEFONE, installRef: '' }),
            ).rejects.toBeInstanceOf(AppPermissionInstallError);

            expect(executadas).toHaveLength(0);
        });

        it('sem telefone', async () => {
            await expect(
                comBanco(null, null).revoke({ phone: '', installRef: INSTALACAO }),
            ).rejects.toBeInstanceOf(AppPermissionPhoneError);

            expect(executadas).toHaveLength(0);
        });

        it('instalacao sem grupo nenhum', async () => {
            await expect(
                comBanco({ IDUSUARIO: 900 }, null, [])
                    .revoke({ phone: TELEFONE, installRef: INSTALACAO }),
            ).rejects.toBeInstanceOf(AppPermissionInstallError);
        });
    });

    describe('condominio que nao existe', () => {

        /**
         * `UUIDINSTALL` e `uniqueidentifier` no SQL Server: texto fora do
         * formato nao vira consulta vazia, o banco recusa a conversao e a
         * chamada morre em erro de servidor. O teste de caixa preta em dev pegou
         * isso — 500 onde a tela espera a recusa.
         */
        it('instalacao que nao e GUID e recusa de negocio, sem tocar no banco', async () => {
            const servico = comBanco({ IDUSUARIO: 900 }, { IDUSUARIO: 900 });

            await expect(servico.grant({
                name: 'Fulano', phone: TELEFONE,
                installRef: 'nao-existe-em-lugar-nenhum', isManager: false,
            })).rejects.toBeInstanceOf(AppPermissionInstallError);

            expect(dataSource.query).not.toHaveBeenCalled();
        });

        it('retirar segue a mesma regra', async () => {
            const servico = comBanco({ IDUSUARIO: 900 }, { IDUSUARIO: 900 });

            await expect(servico.revoke({
                phone: TELEFONE, installRef: 'tambem-nao',
            })).rejects.toBeInstanceOf(AppPermissionInstallError);
        });

        it('GUID bem formado chega a consulta', async () => {
            const servico = comBanco({ IDUSUARIO: 900 }, { IDUSUARIO: 900 });

            await servico.grant({
                name: 'Fulano', phone: TELEFONE,
                installRef: INSTALACAO, isManager: false,
            });

            expect(sqlDe('MLINSTALL')).toBeDefined();
        });
    });

});
