import { HttpException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import {
    CondoAdminUserNotFoundError,
    CondoAdminUserQueryService,
} from 'src/common/services/delphi/condo-admin/condo-admin-user-query.service';
import {
    CondoAdminUserAccessService,
    CondoAdminUserConflictError,
} from 'src/common/services/delphi/condo-admin/condo-admin-user-access.service';
import { CondoAdminUserCommandService } from 'src/common/services/delphi/condo-admin/condo-admin-user-command.service';
import { ModulockerDispatchStatusService } from 'src/common/services/delphi/condo-admin/modulocker-dispatch-status.service';
import { AppBffUserBlockService } from 'src/common/services/delphi/app-bff/app-bff-user-block.service';
import { AppBffPendingService } from 'src/common/services/delphi/app-bff/app-bff-pending.service';
import { CondoAdminUserController } from 'src/common/controllers/condo-admin-user/condo-admin-user.controller';
import { AccountTypes } from 'src/components/ec010.types.modulocker.com.br/account/account-types.enum';
import { IAuthUser } from 'src/components/ec011.services-auth.modulocker.com.br/interfaces/IAuthUser.interface';

/**
 * Bloqueio e aprovação do morador do legado pela gestão do condomínio.
 *
 * ## O que precisa estar travado
 *
 * **As escritas são as do app.** As rotas só traduzem uuid e condomínio para
 * as chaves do Delphi e delegam ao `AppBffUserBlockService` e ao
 * `AppBffPendingService`.
 *
 * **O escopo do gestor vem da sessão.** Condomínio fora dele, ou morador sem
 * vínculo no condomínio, é não encontrado, e nada é gravado.
 *
 * **A lista de pendentes é por morador**, recortada aos modulockers do
 * condomínio, com o estado do vínculo (4 aguardando ganha de 3 bloqueado).
 */
describe('Bloqueio e aprovação do morador do legado', () => {

    const CONDO_A = 'aaaaaaaa-0000-4000-8000-000000000001';
    const CONDO_B = 'bbbbbbbb-0000-4000-8000-000000000002';
    const USER = 'cccccccc-0000-4000-8000-000000000003';
    const OTHER = 'eeeeeeee-0000-4000-8000-000000000005';
    const MCM_A = 'dddddddd-0000-4000-8000-000000000004';
    const UPDATED = new Date('2026-10-01T12:00:00Z');

    let consultas: { sql: string; params: unknown[] }[];
    let respostas: Array<[RegExp, (params: unknown[]) => unknown]>;
    let blocker: { save: jest.Mock };
    let pending: { list: jest.Mock; decide: jest.Mock };
    let query: CondoAdminUserQueryService;
    let access: CondoAdminUserAccessService;

    const responde = (padrao: RegExp, resposta: (params: unknown[]) => unknown) =>
        respostas.unshift([padrao, resposta]);

    const condominio = (over: Record<string, unknown> = {}) =>
        responde(/FROM MLINSTALL I/, () => [{ IDINSTALL: 5, uuidInstall: CONDO_A, IDSITE: 'CA-260101', ...over }]);

    const morador = () => {
        responde(/uuidUsuario = @0/, () => [{
            idUsuario: 77, idMcm: 10, uuidMcm: MCM_A, snMcm: 'MLK-0001', mcmDescription: 'Portaria',
            uuidInstall: CONDO_A, condoDescription: 'Condomínio A', state: 4, admin: 0,
        }]);
        responde(/FROM MLUSUARIO WITH\(NOLOCK\)\s+WHERE IDUSUARIO/, () => [{ idUsuario: 77, uuidUsuario: USER }]);
    };

    const vinculos = (linhas: Array<Record<string, unknown>>) =>
        responde(/M\.IDINSTALL = @0/, () => linhas);

    const pendente = (over: Record<string, unknown> = {}) => ({
        userId: '77', mcmRef: '10', name: 'MARIA', phone: '5511999999999',
        complement: 'APTO 101 BLOCO A', mcmName: 'Portaria', ...over,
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

        const dataSource = { query: executa } as unknown as DataSource;

        blocker = { save: jest.fn(async () => true) };
        pending = { list: jest.fn(async () => []), decide: jest.fn(async (items: unknown[]) => items.length) };

        query = new CondoAdminUserQueryService(dataSource, new ModulockerDispatchStatusService(dataSource));
        access = new CondoAdminUserAccessService(
            dataSource,
            query,
            blocker as unknown as AppBffUserBlockService,
            pending as unknown as AppBffPendingService,
        );
    });

    describe('escopo', () => {

        it('condomínio fora do escopo do gestor é não encontrado, sem consultar a base', async () => {

            await expect(access.setBlocked(USER, CONDO_B, true, [CONDO_A]))
                .rejects.toBeInstanceOf(CondoAdminUserNotFoundError);
            await expect(access.listPending(CONDO_B, [CONDO_A]))
                .rejects.toBeInstanceOf(CondoAdminUserNotFoundError);
            await expect(access.decide(CONDO_B, USER, true, [CONDO_A]))
                .rejects.toBeInstanceOf(CondoAdminUserNotFoundError);

            expect(consultas).toHaveLength(0);
            expect(blocker.save).not.toHaveBeenCalled();
            expect(pending.decide).not.toHaveBeenCalled();
        });

        it('gestor sem condomínio é não encontrado', async () => {

            await expect(access.listPending(CONDO_A, [])).rejects.toBeInstanceOf(CondoAdminUserNotFoundError);
        });

        it('condomínio que não existe é não encontrado', async () => {

            await expect(access.listPending(CONDO_A, undefined)).rejects.toBeInstanceOf(CondoAdminUserNotFoundError);
        });

        it('morador sem vínculo no condomínio é não encontrado, e não é bloqueado', async () => {

            condominio();

            await expect(access.setBlocked(OTHER, CONDO_A, true, [CONDO_A]))
                .rejects.toBeInstanceOf(CondoAdminUserNotFoundError);

            expect(blocker.save).not.toHaveBeenCalled();
        });

        it('o morador é procurado só no condomínio informado', async () => {

            condominio();
            morador();

            await access.setBlocked(USER, CONDO_A.toUpperCase(), true, undefined);

            const busca = consultas.find((c) => /uuidUsuario = @0/.test(c.sql));
            expect(busca.params).toEqual([USER, CONDO_A]);
        });
    });

    describe('bloqueio', () => {

        it('bloquear delega ao serviço do app com o id do Delphi', async () => {

            condominio();
            morador();

            await access.setBlocked(USER, CONDO_A, true, [CONDO_A]);

            expect(blocker.save).toHaveBeenCalledWith(77, true, undefined, true);
        });

        it('desbloquear vai com o administrador já conferido pela sessão', async () => {

            condominio();
            morador();

            await access.setBlocked(USER, CONDO_A, false, [CONDO_A]);

            expect(blocker.save).toHaveBeenCalledWith(77, false, undefined, true);
        });

        it('morador que sumiu do legado entre a leitura e a escrita é não encontrado', async () => {

            condominio();
            morador();
            blocker.save.mockResolvedValueOnce(false);

            await expect(access.setBlocked(USER, CONDO_A, true, [CONDO_A]))
                .rejects.toBeInstanceOf(CondoAdminUserNotFoundError);
        });
    });

    describe('pendentes', () => {

        it('lista pelo IDSITE do condomínio, um item por morador', async () => {

            condominio();
            pending.list.mockResolvedValueOnce([
                pendente(),
                pendente({ mcmRef: '11', complement: 'APTO 101 BLOCO B' }),
            ]);
            vinculos([
                { idUsuario: 77, uuidUsuario: USER, idMcm: 10, state: 3, updatedAt: UPDATED },
                { idUsuario: 77, uuidUsuario: USER, idMcm: 11, state: 4, updatedAt: UPDATED },
            ]);

            const lista = await access.listPending(CONDO_A, [CONDO_A]);

            expect(pending.list).toHaveBeenCalledWith('CA-260101');
            expect(lista).toEqual([{
                id: USER,
                legacyCode: 77,
                name: 'MARIA',
                phone: '5511999999999',
                unit: 'APTO 101 BLOCO A / APTO 101 BLOCO B',
                state: 4,
                stateLabel: 'Aguardando aprovação',
                updatedAt: UPDATED,
            }]);
        });

        it('só bloqueado sai com o estado 3', async () => {

            condominio();
            pending.list.mockResolvedValueOnce([pendente()]);
            vinculos([{ idUsuario: 77, uuidUsuario: USER, idMcm: 10, state: 3, updatedAt: UPDATED }]);

            const [item] = await access.listPending(CONDO_A, undefined);

            expect(item.state).toBe(3);
            expect(item.stateLabel).toBe('Bloqueado');
        });

        it('modulocker de outro condomínio com o mesmo IDSITE fica de fora', async () => {

            condominio();
            pending.list.mockResolvedValueOnce([pendente({ mcmRef: '99' })]);
            vinculos([{ idUsuario: 77, uuidUsuario: USER, idMcm: 10, state: 4, updatedAt: UPDATED }]);

            expect(await access.listPending(CONDO_A, undefined)).toEqual([]);

            const leitura = consultas.find((c) => /M\.IDINSTALL = @0/.test(c.sql));
            expect(leitura.params).toEqual([5, 3, 4]);
        });

        it('condomínio sem IDSITE não tem pendente, e a lista do app não é chamada', async () => {

            condominio({ IDSITE: null });

            expect(await access.listPending(CONDO_A, undefined)).toEqual([]);
            expect(pending.list).not.toHaveBeenCalled();
        });
    });

    describe('decisão', () => {

        it('decide pelo serviço do app, com os modulockers do condomínio em que o morador espera', async () => {

            condominio();
            morador();
            pending.list.mockResolvedValue([
                pendente(),
                pendente({ mcmRef: '11' }),
                pendente({ userId: '88', name: 'JOSE' }),
            ]);
            vinculos([
                { idUsuario: 77, uuidUsuario: USER, idMcm: 10, state: 4, updatedAt: UPDATED },
                { idUsuario: 77, uuidUsuario: USER, idMcm: 11, state: 4, updatedAt: UPDATED },
                { idUsuario: 88, uuidUsuario: OTHER, idMcm: 10, state: 4, updatedAt: UPDATED },
            ]);

            const resposta = await access.decide(CONDO_A, USER, false, [CONDO_A]);

            expect(pending.decide).toHaveBeenCalledWith(
                [{ userId: '77', mcmRef: '10' }, { userId: '77', mcmRef: '11' }],
                false,
                0,
            );
            expect(resposta).toEqual({ id: USER, approved: false, decided: 2 });
        });

        it('morador que não está pendente é conflito, e nada é decidido', async () => {

            condominio();
            morador();

            await expect(access.decide(CONDO_A, USER, true, [CONDO_A]))
                .rejects.toBeInstanceOf(CondoAdminUserConflictError);

            expect(pending.decide).not.toHaveBeenCalled();
        });
    });

    describe('rotas', () => {

        const gestor = { accountType: AccountTypes.condomanager, condoIds: [CONDO_A] } as IAuthUser;
        const backoffice = { accountType: AccountTypes.backoffice } as IAuthUser;

        let servico: { setBlocked: jest.Mock; listPending: jest.Mock; decide: jest.Mock };
        let controller: CondoAdminUserController;

        beforeEach(() => {

            servico = { setBlocked: jest.fn(), listPending: jest.fn(async () => []), decide: jest.fn() };
            controller = new CondoAdminUserController(
                { findDetailed: jest.fn(async () => ({ id: USER })) } as unknown as CondoAdminUserQueryService,
                {} as CondoAdminUserCommandService,
                servico as unknown as CondoAdminUserAccessService,
            );
        });

        it('o gestor passa os condomínios da sessão; o backoffice, nenhum', async () => {

            await controller.handleBlock(gestor, USER, { condoId: CONDO_A });
            await controller.handleUnblock(backoffice, USER, { condoId: CONDO_A });
            await controller.handlePending(gestor, { condoId: CONDO_A });
            await controller.handlePendingDecide(gestor, { condoId: CONDO_A, userId: USER, approve: true });

            expect(servico.setBlocked).toHaveBeenNthCalledWith(1, USER, CONDO_A, true, [CONDO_A]);
            expect(servico.setBlocked).toHaveBeenNthCalledWith(2, USER, CONDO_A, false, undefined);
            expect(servico.listPending).toHaveBeenCalledWith(CONDO_A, [CONDO_A]);
            expect(servico.decide).toHaveBeenCalledWith(CONDO_A, USER, true, [CONDO_A]);
        });

        it('não encontrado responde 404', async () => {

            servico.setBlocked.mockRejectedValueOnce(new CondoAdminUserNotFoundError('Usuário não localizado'));

            const erro = await controller.handleBlock(gestor, USER, { condoId: CONDO_A }).catch((e) => e);

            expect(erro).toBeInstanceOf(HttpException);
            expect(erro.getStatus()).toBe(404);
        });

        it('conflito responde 409', async () => {

            servico.decide.mockRejectedValueOnce(new CondoAdminUserConflictError('não está pendente'));

            const erro = await controller
                .handlePendingDecide(gestor, { condoId: CONDO_A, userId: USER, approve: true })
                .catch((e) => e);

            expect(erro).toBeInstanceOf(HttpException);
            expect(erro.getStatus()).toBe(409);
        });
    });
});
