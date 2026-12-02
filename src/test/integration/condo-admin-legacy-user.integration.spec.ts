import { DataSource } from 'typeorm';
import { AppBffUserRemoveService } from 'src/common/services/delphi/app-bff/app-bff-user-remove.service';
import { CondoAdminLegacyUserService } from 'src/common/services/delphi/condo-admin/condo-admin-legacy-user.service';
import {
    CondoAdminUserNotFoundError,
    CondoAdminUserQueryService,
} from 'src/common/services/delphi/condo-admin/condo-admin-user-query.service';
import {
    CondoAdminUserCommandService,
    CondoAdminUserRefusedError,
} from 'src/common/services/delphi/condo-admin/condo-admin-user-command.service';
import { CondoAdminUserConflictError } from 'src/common/services/delphi/condo-admin/condo-admin-user-access.service';
import { ModulockerDispatchStatusService } from 'src/common/services/delphi/condo-admin/modulocker-dispatch-status.service';
import { Ews027Harness, bootstrapEws027Harness } from '../fixtures/ews027-mssql-harness';
import { CONDO_A_UUID, TIPO_APTO } from '../fixtures/condo-admin-user.fixture';
import {
    CARLA_ID,
    CARLA_PHONE,
    CONDO_C_ID,
    CONDO_C_UUID,
    DIEGO_ID,
    DIEGO_PHONE,
    FABIO_ID,
    FABIO_PHONE,
    MCM_C1_ID,
    MCM_C2_ID,
    TIPO_BLOCO,
    TIPO_TORRE,
    seedCondoAdminLegacyUsers,
} from '../fixtures/condo-admin-legacy-user.fixture';

/**
 * O cadastro de moradores pelo `IDINSTALL` contra **MSSQL real**.
 *
 * O que precisa estar travado:
 *
 * - os complementos juntam os tipos ligados ao modulocker e os tipos do padrão;
 * - o mesmo telefone entra em várias unidades, mas a mesma pessoa na mesma
 *   unidade não entra duas vezes — ativa é conflito, removida é reativada;
 * - o telefone não muda na alteração, e só o complemento alterado passa pelo
 *   padrão;
 * - toda escrita deixa o aviso de usuário em `MLTASKTRAY`.
 */

jest.setTimeout(600_000);

describe('Cadastro de moradores do legado pelo condomínio (integração · MSSQL)', () => {

    let harness: Ews027Harness;
    let service: CondoAdminLegacyUserService;

    beforeAll(async () => {

        harness = await bootstrapEws027Harness();
        await seedCondoAdminLegacyUsers(harness.dataSource);

        const dataSource: DataSource = harness.dataSource;
        const dispatch = new ModulockerDispatchStatusService(dataSource);
        const remover = new AppBffUserRemoveService(dataSource);
        const commands = new CondoAdminUserCommandService(
            dataSource, new CondoAdminUserQueryService(dataSource, dispatch), dispatch, remover,
            { accountOwnerOf: async () => 0 } as any,
        );

        service = new CondoAdminLegacyUserService(dataSource, commands, dispatch, remover);
    }, 600_000);

    afterAll(async () => {
        if (harness) await harness.stop();
    });

    const tasksOf = (idUsuario: number) => harness.dataSource.query(`
        SELECT TPTASK, STTASK FROM MLTASKTRAY WHERE IDUSUARIO = @0 ORDER BY IDTASKTRAY
    `, [idUsuario]);

    const linksOf = (idUsuario: number) => harness.dataSource.query(`
        SELECT MD.IDMCM, ISNULL(GU.STUSUARIO, 0) STUSUARIO
        FROM MLGRUPOUSUARIO_MLUSUARIO GU
            JOIN MLGRUPOUSUARIO G ON ( G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
            JOIN MLUNIDADELOGICA UL ON ( UL.IDUNIDADELOGICA = G.IDUNIDADELOGICA )
            JOIN MLMODULE MD ON ( MD.IDMODULE = UL.IDMODULE )
        WHERE GU.IDUSUARIO = @0
        ORDER BY MD.IDMCM
    `, [idUsuario]);

    const complementsOf = (idUsuario: number) => harness.dataSource.query(`
        SELECT UE.IDMCM, CAST(C.IDTIPOCOMPLEMENTO AS INT) IDTIPOCOMPLEMENTO, C.VLCOMPLEMENTO
        FROM MLUSUARIO_MLENDERECO UE
            JOIN MLCOMPLEMENTO C ON ( C.IDENDERECO = UE.IDENDERECO )
        WHERE UE.IDUSUARIO = @0
        ORDER BY UE.IDMCM, CAST(C.IDTIPOCOMPLEMENTO AS INT)
    `, [idUsuario]);

    const torre = (value: string) => ({ kindId: TIPO_TORRE, value });
    const apto = (value: string) => ({ kindId: TIPO_APTO, value });

    describe('complementos do condomínio', () => {

        it('juntam os tipos ligados e os do padrão, na ordem do modulocker', async () => {

            expect(await service.listKinds(CONDO_C_ID, undefined)).toEqual({
                condoId: CONDO_C_ID,
                kinds: [
                    { id: TIPO_TORRE, name: 'Torre', onlyNumber: false, freeText: false, values: ['NORTE', 'SUL'] },
                    { id: TIPO_APTO, name: 'Apto', onlyNumber: true, freeText: false, values: [] },
                    { id: TIPO_BLOCO, name: 'Bloco', onlyNumber: false, freeText: true, values: ['A', 'B'] },
                ],
            });
        });

        it('o gestor só vê os condomínios da sessão', async () => {

            await expect(service.listKinds(CONDO_C_ID, [CONDO_A_UUID]))
                .rejects.toBeInstanceOf(CondoAdminUserNotFoundError);

            await expect(service.listKinds(CONDO_C_ID, [CONDO_C_UUID])).resolves.toBeTruthy();
        });
    });

    describe('cadastro', () => {

        it('coloca o morador nos dois modulockers, grava os complementos e avisa a fila', async () => {

            const created = await service.create({
                condoId: CONDO_C_ID, name: ' eva lima ', phone: '(55) 11 90000-6399', kinds: [torre('NORTE'), apto('7')],
            });

            expect(created).toEqual(expect.objectContaining({
                condoId: CONDO_C_ID, name: 'EVA LIMA', phone: '5511900006399', reactivated: false,
            }));
            expect(created.kinds).toEqual([
                { kindId: TIPO_TORRE, name: 'Torre', value: 'NORTE' },
                { kindId: TIPO_APTO, name: 'Apto', value: '7' },
                { kindId: TIPO_BLOCO, name: 'Bloco', value: '' },
            ]);

            expect(await linksOf(created.id)).toEqual([
                { IDMCM: MCM_C1_ID, STUSUARIO: 0 },
                { IDMCM: MCM_C2_ID, STUSUARIO: 0 },
            ]);

            /** A torre não está ligada ao 603, mas tem padrão lá: a linha é criada. */
            expect(await complementsOf(created.id)).toEqual([
                { IDMCM: MCM_C1_ID, IDTIPOCOMPLEMENTO: TIPO_APTO, VLCOMPLEMENTO: '7' },
                { IDMCM: MCM_C1_ID, IDTIPOCOMPLEMENTO: TIPO_TORRE, VLCOMPLEMENTO: 'NORTE' },
                { IDMCM: MCM_C1_ID, IDTIPOCOMPLEMENTO: TIPO_BLOCO, VLCOMPLEMENTO: null },
                { IDMCM: MCM_C2_ID, IDTIPOCOMPLEMENTO: TIPO_APTO, VLCOMPLEMENTO: '7' },
                { IDMCM: MCM_C2_ID, IDTIPOCOMPLEMENTO: TIPO_TORRE, VLCOMPLEMENTO: 'NORTE' },
            ]);

            expect(await tasksOf(created.id)).toEqual([{ TPTASK: 1, STTASK: 0 }]);
        });

        it('recusa valor fora do padrão, apartamento que não é número e complemento alheio', async () => {

            const body = { condoId: CONDO_C_ID, name: 'Gil', phone: '5511900006398' };

            await expect(service.create({ ...body, kinds: [torre('LESTE')] }))
                .rejects.toThrow(new CondoAdminUserRefusedError('Torre fora do padrão definido'));
            await expect(service.create({ ...body, kinds: [apto('10A')] }))
                .rejects.toThrow(new CondoAdminUserRefusedError('Apto aceita só número'));
            await expect(service.create({ ...body, kinds: [{ kindId: 999, value: 'X' }] }))
                .rejects.toBeInstanceOf(CondoAdminUserRefusedError);

            const [{ total }] = await harness.dataSource.query(
                `SELECT COUNT(*) total FROM MLUSUARIO WHERE TELEFONE = '5511900006398'`,
            );

            expect(total).toBe(0);
        });

        it('o último nível aceita valor fora do padrão', async () => {

            const created = await service.create({
                condoId: CONDO_C_ID, name: 'Hugo', phone: '5511900006397',
                kinds: [torre('SUL'), apto('5'), { kindId: TIPO_BLOCO, value: 'ANEXO' }],
            });

            expect(created.kinds.find((kind) => kind.kindId === TIPO_BLOCO).value).toBe('ANEXO');
        });

        it('a mesma pessoa ativa na mesma unidade é conflito', async () => {

            await expect(service.create({
                condoId: CONDO_C_ID, name: 'carla dias ', phone: CARLA_PHONE, kinds: [torre('NORTE'), apto('10')],
            })).rejects.toBeInstanceOf(CondoAdminUserConflictError);
        });

        it('o mesmo telefone em outra unidade é outro cadastro', async () => {

            const other = await service.create({
                condoId: CONDO_C_ID, name: 'Carla Dias', phone: CARLA_PHONE, kinds: [torre('NORTE'), apto('11')],
            });

            expect(other.id).not.toBe(CARLA_ID);
            expect(other.reactivated).toBe(false);
        });

        it('a mesma pessoa removida da mesma unidade é reativada, e entra no modulocker que faltava', async () => {

            const again = await service.create({
                condoId: CONDO_C_ID, name: 'Diego Reis', phone: DIEGO_PHONE, kinds: [torre('SUL'), apto('20')],
            });

            expect(again).toEqual(expect.objectContaining({ id: DIEGO_ID, name: 'DIEGO REIS', reactivated: true }));
            expect(await linksOf(DIEGO_ID)).toEqual([
                { IDMCM: MCM_C1_ID, STUSUARIO: 0 },
                { IDMCM: MCM_C2_ID, STUSUARIO: 0 },
            ]);
            expect(await tasksOf(DIEGO_ID)).toEqual([{ TPTASK: 1, STTASK: 0 }]);
        });
    });

    describe('alteração', () => {

        it('não troca o telefone', async () => {

            await expect(service.update(FABIO_ID, {
                condoId: CONDO_C_ID, name: 'Fabio Nunes', phone: '5511999999999',
            })).rejects.toThrow(new CondoAdminUserRefusedError('O telefone não pode ser alterado'));
        });

        it('valor fora do padrão que não mudou passa; o que mudou é validado', async () => {

            const updated = await service.update(FABIO_ID, {
                condoId: CONDO_C_ID, name: 'Fabio Nunes Filho', phone: FABIO_PHONE, kinds: [torre('FIJI'), apto('31')],
            });

            expect(updated.name).toBe('FABIO NUNES FILHO');
            expect(updated.kinds.find((kind) => kind.kindId === TIPO_APTO).value).toBe('31');
            expect(updated.kinds.find((kind) => kind.kindId === TIPO_TORRE).value).toBe('FIJI');
            expect(await tasksOf(FABIO_ID)).toEqual([{ TPTASK: 1, STTASK: 0 }]);

            await expect(service.update(FABIO_ID, {
                condoId: CONDO_C_ID, name: 'Fabio Nunes Filho', phone: FABIO_PHONE, kinds: [torre('LESTE')],
            })).rejects.toThrow(new CondoAdminUserRefusedError('Torre fora do padrão definido'));
        });

        it('levar o morador para a unidade de outra linha igual e ativa é conflito', async () => {

            const [{ IDUSUARIO: segunda }] = await harness.dataSource.query(`
                SELECT MAX(IDUSUARIO) IDUSUARIO FROM MLUSUARIO WHERE TELEFONE = @0
            `, [CARLA_PHONE]);

            await expect(service.update(segunda, {
                condoId: CONDO_C_ID, name: 'Carla Dias', phone: CARLA_PHONE, kinds: [apto('10')],
            })).rejects.toBeInstanceOf(CondoAdminUserConflictError);
        });
    });

    describe('remoção', () => {

        it('marca os vínculos do condomínio como removidos, mantém o cadastro e avisa a fila', async () => {

            await service.remove(CARLA_ID, CONDO_C_ID);

            expect(await linksOf(CARLA_ID)).toEqual([
                { IDMCM: MCM_C1_ID, STUSUARIO: 2 },
                { IDMCM: MCM_C2_ID, STUSUARIO: 2 },
            ]);

            const [usuario] = await harness.dataSource.query(
                `SELECT NMUSUARIO FROM MLUSUARIO WHERE IDUSUARIO = @0`, [CARLA_ID],
            );

            expect(usuario.NMUSUARIO).toBe('CARLA DIAS');
            expect(await tasksOf(CARLA_ID)).toEqual([{ TPTASK: 1, STTASK: 0 }]);
        });

        it('morador de outro condomínio é não encontrado', async () => {

            await expect(service.remove(6001, CONDO_C_ID)).rejects.toBeInstanceOf(CondoAdminUserNotFoundError);
        });
    });
});
