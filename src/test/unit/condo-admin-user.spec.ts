import { DataSource } from 'typeorm';
import {
    CondoAdminUserNotFoundError,
    CondoAdminUserQueryService,
} from 'src/common/services/delphi/condo-admin/condo-admin-user-query.service';
import {
    CondoAdminUserCommandService,
    CondoAdminUserRefusedError,
} from 'src/common/services/delphi/condo-admin/condo-admin-user-command.service';
import { ModulockerDispatchStatusService } from 'src/common/services/delphi/condo-admin/modulocker-dispatch-status.service';
import { AppBffUserRemoveService } from 'src/common/services/delphi/app-bff/app-bff-user-remove.service';

/**
 * A gestão de moradores do legado.
 *
 * ## O que precisa estar travado
 *
 * **O escopo do gestor não sai do corpo da requisição.** Ele é imposto pelo
 * servidor sobre o condomínio de cada vínculo; gestor sem condomínio vê página
 * vazia, e morador fora do escopo é "não encontrado".
 *
 * **"Confirmado" só quando o equipamento confirmou o comando deste pedido.**
 * A tela decide se o morador chegou ao armário por esse estado; o comando acha
 * a própria confirmação pelo `tid`, e sem resposta ele segue aguardando.
 *
 * **Toda escrita avisa o equipamento na mesma transação.**
 */
describe('Gestão de moradores do legado', () => {

    const CONDO_A = 'aaaaaaaa-0000-4000-8000-000000000001';
    const CONDO_B = 'bbbbbbbb-0000-4000-8000-000000000002';
    const USER = 'cccccccc-0000-4000-8000-000000000003';
    const MCM_A = 'dddddddd-0000-4000-8000-000000000004';

    let consultas: { sql: string; params: unknown[] }[];
    let respostas: Array<[RegExp, (params: unknown[]) => unknown]>;
    let dataSource: { query: jest.Mock; transaction: jest.Mock };
    let dispatch: ModulockerDispatchStatusService;
    let query: CondoAdminUserQueryService;
    let commands: CondoAdminUserCommandService;
    let remover: { remove: jest.Mock };
    let owner: { accountOwnerOf: jest.Mock };

    const responde = (padrao: RegExp, resposta: (params: unknown[]) => unknown) =>
        respostas.unshift([padrao, resposta]);

    const vinculo = (over: Record<string, unknown> = {}) => ({
        idUsuario: 77, idMcm: 10, uuidMcm: MCM_A, snMcm: 'MLK-0001', mcmDescription: 'Portaria',
        uuidInstall: CONDO_A, condoDescription: 'Condomínio A', state: 0, admin: 0, ...over,
    });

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

        remover = { remove: jest.fn(async () => ({ alcancados: 1 })) };
        owner = { accountOwnerOf: jest.fn(async () => 0) };

        dispatch = new ModulockerDispatchStatusService(dataSource as unknown as DataSource);
        query = new CondoAdminUserQueryService(dataSource as unknown as DataSource, dispatch);
        commands = new CondoAdminUserCommandService(
            dataSource as unknown as DataSource,
            query,
            dispatch,
            remover as unknown as AppBffUserRemoveService,
            owner as any,
        );
    });

    describe('escopo', () => {

        it('impõe os condomínios da sessão mesmo quando o filtro pede outro', async () => {

            await query.search({ filters: [{ attribute: 'condoId', operator: 'eq', value: CONDO_B }] }, [CONDO_A]);

            const pagina = consultas.find((c) => c.sql.includes('COUNT(*) OVER()'));

            expect(pagina.sql).toMatch(/L\.uuidInstall IN \(@\d+\) AND/);
            expect(pagina.params).toEqual(expect.arrayContaining([CONDO_A, CONDO_B]));
        });

        it('texto livre procura também a unidade e o rótulo do estado', async () => {

            await query.search({ query: 'bloq' }, [CONDO_A]);

            const pagina = consultas.find((c) => c.sql.includes('COUNT(*) OVER()'));

            expect(pagina.sql).toContain('MLCOMPLEMENTO');
            expect(pagina.sql).toMatch(/L\.state IN \(@\d+\)/);
            expect(pagina.params).toEqual(expect.arrayContaining(['bloq%', '%bloq%', 3]));
        });

        it('filtra pela unidade, num pedaço do complemento', async () => {

            await query.search({ filters: [{ attribute: 'unit', operator: 'like', value: 'TORRE 1' }] }, [CONDO_A]);

            const pagina = consultas.find((c) => c.sql.includes('COUNT(*) OVER()'));

            expect(pagina.params).toEqual(expect.arrayContaining(['%TORRE 1%']));
        });

        it('gestor sem condomínio recebe página vazia, sem consultar a base', async () => {

            const pagina = await query.search({}, []);

            expect(pagina.data).toEqual([]);
            expect(pagina.info.total).toBe(0);
            expect(consultas).toHaveLength(0);
        });

        it('backoffice não recebe cláusula de escopo', async () => {

            responde(/COUNT\(\*\) total/, () => [{ total: 0 }]);

            await query.search({}, undefined);

            expect(consultas[0].sql).toContain('1 = 1 AND');
        });

        it('morador fora do escopo é não encontrado', async () => {

            await expect(query.findByUuid(USER, [CONDO_A])).rejects.toBeInstanceOf(CondoAdminUserNotFoundError);
        });

        it('convite para modulocker fora do escopo é não encontrado, e nada é gravado', async () => {

            await expect(commands.invite({ phone: '5511999999999', modulockerIds: [MCM_A] }, [CONDO_A]))
                .rejects.toBeInstanceOf(CondoAdminUserNotFoundError);

            expect(dataSource.transaction).not.toHaveBeenCalled();
        });
    });

    describe('enviado ao modulocker', () => {

        const tarefa = (over: Record<string, unknown> = {}) => ({
            IDTASKTRAY: 900, STTASK: 2, DTTASK: new Date('2026-09-24T10:00:00Z'), ...over,
        });

        it('sem aviso nenhum é never-sent', async () => {

            const [status] = await dispatch.statusOf('users', { idUsuario: 77 }, [10]);

            expect(status.state).toBe('never-sent');
        });

        it('aviso ainda não expandido pela fila é queued', async () => {

            responde(/FROM MLTASKTRAY/, () => [tarefa({ STTASK: 0 })]);

            const [status] = await dispatch.statusOf('users', { idUsuario: 77 }, [10]);

            expect(status.state).toBe('queued');
        });

        it('fila sem comando para o modulocker é not-dispatched (estava offline)', async () => {

            responde(/FROM MLTASKTRAY/, () => [tarefa()]);

            const [status] = await dispatch.statusOf('users', { idUsuario: 77 }, [10]);

            expect(status.state).toBe('not-dispatched');
        });

        it('confirmação do tid do comando, com resultado zero, é confirmed', async () => {

            responde(/FROM MLTASKTRAY/, () => [tarefa()]);
            responde(/FROM MLQUEUECMDTASKTRAY/, () => [
                { IDMCM: 10, STCMD: 4, DTACK: new Date('2026-09-24T10:05:00Z'), STRESULT: 0 },
            ]);

            const [status] = await dispatch.statusOf('users', { idUsuario: 77 }, [10]);

            expect(status.state).toBe('confirmed');
            expect(status.confirmedAt).toEqual(new Date('2026-09-24T10:05:00Z'));

            const leitura = consultas.find((c) => c.sql.includes('FROM MLQUEUECMDTASKTRAY'));
            expect(leitura.sql).toContain("AK.TID = TRY_CAST(JSON_VALUE(Q.BODY, '$.tid') AS BIGINT)");
            expect(leitura.params).toEqual([900, 0]);
        });

        it('comando entregue sem resposta do equipamento é awaiting-confirmation', async () => {

            responde(/FROM MLTASKTRAY/, () => [tarefa()]);
            responde(/FROM MLQUEUECMDTASKTRAY/, () => [{ IDMCM: 10, STCMD: 4, DTACK: null, STRESULT: null }]);

            const [status] = await dispatch.statusOf('users', { idUsuario: 77 }, [10]);

            expect(status.state).toBe('awaiting-confirmation');
        });

        it('comando suspenso ou equipamento com erro é failed', async () => {

            responde(/FROM MLTASKTRAY/, () => [tarefa()]);
            responde(/FROM MLQUEUECMDTASKTRAY/, () => [
                { IDMCM: 10, STCMD: 8, DTACK: null, STRESULT: null },
                { IDMCM: 11, STCMD: 4, DTACK: null, STRESULT: 1 },
            ]);

            const status = await dispatch.statusOf('users', { idUsuario: 77 }, [10, 11]);

            expect(status.map((s) => s.state)).toEqual(['failed', 'failed']);
        });

        it('comando aguardando envio é sending', async () => {

            responde(/FROM MLTASKTRAY/, () => [tarefa()]);
            responde(/FROM MLQUEUECMDTASKTRAY/, () => [{ IDMCM: 10, STCMD: 0, DTACK: null, STRESULT: null }]);

            const [status] = await dispatch.statusOf('users', { idUsuario: 77 }, [10]);

            expect(status.state).toBe('sending');
        });

        it('morador que não ativou o app aparece como waiting-activation', async () => {

            responde(/uuidUsuario = @0/, () => [vinculo()]);
            responde(/FROM MLUSUARIO WITH\(NOLOCK\)\s+WHERE IDUSUARIO/, () => [{ idUsuario: 77, uuidUsuario: USER, activated: 0 }]);
            responde(/FROM MLTASKTRAY/, () => [tarefa()]);
            responde(/FROM MLQUEUECMDTASKTRAY/, () => [
                { IDMCM: 10, STCMD: 4, DTACK: new Date('2026-09-24T10:05:00Z'), STRESULT: 0 },
            ]);

            const detalhe = await query.findDetailed(USER, [CONDO_A]) as { modulockers: Array<{ sentToModulocker: { state: string } }> };

            expect(detalhe.modulockers[0].sentToModulocker.state).toBe('waiting-activation');
        });
    });

    describe('estado do vínculo', () => {

        it('vem traduzido na busca e no detalhe, junto do número', async () => {

            responde(/COUNT\(\*\) OVER\(\)/, () => [{ total: 1, uuidUsuario: USER, idUsuario: 77, state: 3, admin: 0, activated: 1 }]);
            responde(/uuidUsuario = @0/, () => [vinculo({ state: 4 })]);
            responde(/FROM MLUSUARIO WITH\(NOLOCK\)\s+WHERE IDUSUARIO/, () => [{ idUsuario: 77, uuidUsuario: USER, activated: 1 }]);

            const pagina = await query.search({}, [CONDO_A]);
            const detalhe = await query.findDetailed(USER, [CONDO_A]) as { modulockers: Array<{ state: number; stateLabel: string }> };

            expect(pagina.data[0]).toEqual(expect.objectContaining({ state: 3, stateLabel: 'Bloqueado' }));
            expect(detalhe.modulockers[0]).toEqual(expect.objectContaining({ state: 4, stateLabel: 'Aguardando aprovação' }));
        });
    });

    describe('escritas', () => {

        beforeEach(() => {
            responde(/uuidUsuario = @0/, () => [vinculo()]);
            responde(/FROM MLUSUARIO WITH\(NOLOCK\)\s+WHERE IDUSUARIO/, () => [{ idUsuario: 77, uuidUsuario: USER, activated: 1 }]);
        });

        it('a alteração grava só o que veio e avisa o equipamento na mesma transação', async () => {

            await commands.update(USER, { name: 'ana souza' }, [CONDO_A]);

            const update = consultas.find((c) => c.sql.includes('UPDATE MLUSUARIO SET'));

            expect(update.sql).toMatch(/SET NMUSUARIO = @0, IDREST = @1/);
            expect(update.params).toEqual(['ANA SOUZA', 3, 77]);
            expect(dataSource.transaction).toHaveBeenCalledTimes(1);
            expect(consultas.some((c) => c.sql.includes('INSERT INTO MLTASKTRAY') && c.params[0] === 1 && c.params[2] === 77))
                .toBe(true);
        });

        it('complemento que não é do morador recusa a alteração inteira', async () => {

            responde(/DECLARE @updated/, () => [{ updated: 0 }]);

            await expect(commands.update(USER, { complements: [{ id: 'x', value: '302' }] }, [CONDO_A]))
                .rejects.toBeInstanceOf(CondoAdminUserRefusedError);

            expect(consultas.some((c) => c.sql.includes('INSERT INTO MLTASKTRAY'))).toBe(false);
        });

        it('a remoção é a mesma do app, só nos modulockers do escopo', async () => {

            await commands.remove(USER, undefined, [CONDO_A]);

            expect(remover.remove).toHaveBeenCalledWith({ userId: '77', mcmIds: [10] });
        });

        it('convite com telefone curto é recusado', async () => {

            await expect(commands.invite({ phone: '1199', modulockerIds: [MCM_A] }, [CONDO_A]))
                .rejects.toBeInstanceOf(CondoAdminUserRefusedError);
        });

        it('convite em modulocker sem síndico é recusado, como no Delphi', async () => {

            responde(/FROM MLMCM M WITH\(NOLOCK\)\s+JOIN MLINSTALL/, () => [{ IDMCM: 10, uuidMcm: MCM_A }]);

            await expect(commands.invite({ phone: '5511999999999', modulockerIds: [MCM_A] }, [CONDO_A]))
                .rejects.toThrow('Não foi localizado nenhum usuário ADM');
        });

        it('convite de telefone novo cria o morador, entra no modulocker e avisa o equipamento', async () => {

            responde(/FROM MLMCM M WITH\(NOLOCK\)\s+JOIN MLINSTALL/, () => [{ IDMCM: 10, uuidMcm: MCM_A }]);
            responde(/SELECT TOP 1 M.APROVACAOAUTOMATICA/, () => [{ APROVACAOAUTOMATICA: 0 }]);
            responde(/INSERT INTO MLUSUARIO /, () => [{ ID: 88 }]);
            responde(/SELECT TOP 1 GU.IDGRUPOUSUARIO/, () => [{ IDGRUPOUSUARIO: 5 }]);
            responde(/JOIN MLENDERECO E ON \( E.IDENDERECO = M.IDENDERECO \)/,
                () => [{ LOGRADOURO: 'RUA', NUMERO: '1', BAIRRO: 'B', CEP: '0', IDCIDADE: 3 }]);
            responde(/INSERT INTO MLENDERECO/, () => [{ ID: 55 }]);
            responde(/SELECT LOWER\(CONVERT\(VARCHAR\(36\), UUIDUSUARIO\)\) uuid/, () => [{ uuid: USER }]);

            const criado = await commands.invite({ phone: '+55 (11) 99999-9999', modulockerIds: [MCM_A] }, [CONDO_A]);

            expect(criado).toEqual({ id: USER });

            const insercao = consultas.find((c) => c.sql.includes('INSERT INTO MLUSUARIO '));
            expect(insercao.params[0]).toBe('5511999999999');

            expect(consultas.some((c) => c.sql.includes('INSERT INTO MLGRUPOUSUARIO_MLUSUARIO') && c.params[1] === 88)).toBe(true);
            expect(consultas.some((c) => c.sql.includes('INSERT INTO MLUSUARIO_MLENDERECO'))).toBe(true);
            expect(consultas.some((c) => c.sql.includes('INSERT INTO MLTASKTRAY') && c.params[2] === 88)).toBe(true);
            expect(consultas.some((c) => c.sql.includes('UPDATE GU SET GU.STUSUARIO'))).toBe(false);
        });

        /**
         * No legado o mesmo telefone tem uma linha por destinatario da conta da
         * plataforma nova; o convite vai para a linha que o app carrega.
         */
        it('com conta na plataforma nova, o convite reaproveita a linha da conta', async () => {

            owner.accountOwnerOf.mockResolvedValue(83796);

            responde(/FROM MLMCM M WITH\(NOLOCK\)\s+JOIN MLINSTALL/, () => [{ IDMCM: 10, uuidMcm: MCM_A }]);
            responde(/SELECT TOP 1 M.APROVACAOAUTOMATICA/, () => [{ APROVACAOAUTOMATICA: 0 }]);
            responde(/SELECT TOP 1 GU.IDGRUPOUSUARIO/, () => [{ IDGRUPOUSUARIO: 5 }]);
            responde(/JOIN MLENDERECO E ON \( E.IDENDERECO = M.IDENDERECO \)/,
                () => [{ LOGRADOURO: 'RUA', NUMERO: '1', BAIRRO: 'B', CEP: '0', IDCIDADE: 3 }]);
            responde(/SELECT TOP 1 IDUSUARIO FROM MLUSUARIO\s+WHERE TELEFONE = @0/, () => [{ IDUSUARIO: 83796 }]);
            responde(/INSERT INTO MLENDERECO/, () => [{ ID: 55 }]);
            responde(/SELECT LOWER\(CONVERT\(VARCHAR\(36\), UUIDUSUARIO\)\) uuid/, () => [{ uuid: USER }]);

            await commands.invite({ phone: '5511912707438', modulockerIds: [MCM_A] }, [CONDO_A]);

            const busca = consultas.find((c) => /SELECT TOP 1 IDUSUARIO FROM MLUSUARIO\s+WHERE TELEFONE = @0/.test(c.sql));

            expect(owner.accountOwnerOf).toHaveBeenCalledWith('5511912707438');
            expect(busca?.sql).toContain('ORDER BY CASE WHEN IDUSUARIO = @1 THEN 0 ELSE 1 END, IDUSUARIO DESC');
            expect(busca?.params).toEqual(['5511912707438', 83796]);
            expect(consultas.some((c) => c.sql.includes('INSERT INTO MLUSUARIO '))).toBe(false);
            expect(consultas.some((c) => c.sql.includes('INSERT INTO MLTASKTRAY') && c.params[2] === 83796)).toBe(true);
        });
    });
});
