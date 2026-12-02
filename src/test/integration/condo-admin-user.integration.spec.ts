import { DataSource } from 'typeorm';
import { AppBffUserRemoveService } from 'src/common/services/delphi/app-bff/app-bff-user-remove.service';
import {
    CondoAdminUserNotFoundError,
    CondoAdminUserQueryService,
} from 'src/common/services/delphi/condo-admin/condo-admin-user-query.service';
import {
    CondoAdminUserCommandService,
    CondoAdminUserRefusedError,
} from 'src/common/services/delphi/condo-admin/condo-admin-user-command.service';
import { ModulockerDispatchStatusService } from 'src/common/services/delphi/condo-admin/modulocker-dispatch-status.service';
import { Ews027Harness, bootstrapEws027Harness } from '../fixtures/ews027-mssql-harness';
import {
    CONDO_A_UUID,
    CONDO_B_UUID,
    MCM_A_ID,
    MCM_A_UUID,
    MCM_B_UUID,
    RESIDENT_A_APTO_UUID,
    RESIDENT_A_ID,
    RESIDENT_A_UUID,
    RESIDENT_B_APTO_UUID,
    RESIDENT_B_UUID,
    seedCondoAdminUsers,
} from '../fixtures/condo-admin-user.fixture';

/**
 * A gestão de moradores contra **MSSQL real**.
 *
 * O que só o banco prova: que o SQL das escritas roda — o `OUTPUT` sobre
 * tabela com gatilho, o `SCOPE_IDENTITY` do convite, os `IN` montados —, que o
 * aviso ao equipamento nasce na mesma transação da escrita, e que a leitura do
 * andamento casa o comando com a confirmação pelo `tid`.
 */

jest.setTimeout(600_000);

describe('Gestão de moradores do legado (integração · MSSQL)', () => {

    let harness: Harness;
    let query: CondoAdminUserQueryService;
    let commands: CondoAdminUserCommandService;

    type Harness = Ews027Harness;

    beforeAll(async () => {

        harness = await bootstrapEws027Harness();
        await seedCondoAdminUsers(harness.dataSource);

        const dataSource: DataSource = harness.dataSource;
        const dispatch = new ModulockerDispatchStatusService(dataSource);

        query = new CondoAdminUserQueryService(dataSource, dispatch);
        commands = new CondoAdminUserCommandService(
            dataSource, query, dispatch, new AppBffUserRemoveService(dataSource),
            { accountOwnerOf: async () => 0 } as any,
        );
    }, 600_000);

    afterAll(async () => {
        if (harness) await harness.stop();
    });

    const tasksOf = (idUsuario: number) => harness.dataSource.query(`
        SELECT TPTASK, STTASK, IDUSUARIO FROM MLTASKTRAY WHERE IDUSUARIO = @0 ORDER BY IDTASKTRAY
    `, [idUsuario]);

    it('a busca do gestor só traz os moradores do condomínio dele', async () => {

        const pagina = await query.search({}, [CONDO_A_UUID]);
        const ids = pagina.data.map((item) => item.id);

        expect(ids).toContain(RESIDENT_A_UUID);
        expect(ids).not.toContain(RESIDENT_B_UUID);
        expect(pagina.data.every((item) => item.condoId === CONDO_A_UUID)).toBe(true);
    });

    it('filtro por condomínio alheio só estreita até o vazio', async () => {

        const pagina = await query.search(
            { filters: [{ attribute: 'condoId', operator: 'eq', value: CONDO_B_UUID }] },
            [CONDO_A_UUID],
        );

        expect(pagina.info.total).toBe(0);
    });

    it('o detalhe traz o complemento, e morador de outro condomínio é não encontrado', async () => {

        const detalhe = await query.findDetailed(RESIDENT_A_UUID, [CONDO_A_UUID]) as any;

        expect(detalhe.modulockers).toHaveLength(1);
        expect(detalhe.modulockers[0].complements).toEqual([{ id: RESIDENT_A_APTO_UUID, kind: 'Apto', value: '101' }]);
        expect(detalhe.modulockers[0].sentToModulocker.state).toBe('never-sent');

        await expect(query.findDetailed(RESIDENT_B_UUID, [CONDO_A_UUID]))
            .rejects.toBeInstanceOf(CondoAdminUserNotFoundError);
    });

    it('a alteração grava o cadastro e o apartamento, e avisa o equipamento', async () => {

        await commands.update(RESIDENT_A_UUID, {
            name: 'ana souza lima',
            isHandicap: true,
            complements: [{ id: RESIDENT_A_APTO_UUID, value: '102' }],
        }, [CONDO_A_UUID]);

        const [usuario] = await harness.dataSource.query(`
            SELECT NMUSUARIO, FLCADEIRANTE, IDREST FROM MLUSUARIO WHERE IDUSUARIO = @0
        `, [RESIDENT_A_ID]);

        expect(usuario).toEqual({ NMUSUARIO: 'ANA SOUZA LIMA', FLCADEIRANTE: 1, IDREST: 3 });

        const [apto] = await harness.dataSource.query(`
            SELECT VLCOMPLEMENTO FROM MLCOMPLEMENTO WHERE UUIDCOMPLEMENTO = @0
        `, [RESIDENT_A_APTO_UUID]);

        expect(apto.VLCOMPLEMENTO).toBe('102');
        expect(await tasksOf(RESIDENT_A_ID)).toEqual([{ TPTASK: 1, STTASK: 0, IDUSUARIO: RESIDENT_A_ID }]);
    });

    it('o apartamento de outro morador não é alcançado, e nada é gravado', async () => {

        const antes = (await tasksOf(RESIDENT_A_ID)).length;

        await expect(commands.update(RESIDENT_A_UUID, {
            name: 'NAO GRAVA',
            complements: [{ id: RESIDENT_B_APTO_UUID, value: '999' }],
        }, [CONDO_A_UUID])).rejects.toBeInstanceOf(CondoAdminUserRefusedError);

        const [apto] = await harness.dataSource.query(`
            SELECT VLCOMPLEMENTO FROM MLCOMPLEMENTO WHERE UUIDCOMPLEMENTO = @0
        `, [RESIDENT_B_APTO_UUID]);
        const [usuario] = await harness.dataSource.query(`SELECT NMUSUARIO FROM MLUSUARIO WHERE IDUSUARIO = @0`, [RESIDENT_A_ID]);

        expect(apto.VLCOMPLEMENTO).toBe('202');
        expect(usuario.NMUSUARIO).toBe('ANA SOUZA LIMA');
        expect(await tasksOf(RESIDENT_A_ID)).toHaveLength(antes);
    });

    it('o andamento segue a fila até a confirmação do tid do comando', async () => {

        const [tarefa] = await harness.dataSource.query(`
            SELECT TOP 1 IDTASKTRAY FROM MLTASKTRAY WHERE IDUSUARIO = @0 ORDER BY IDTASKTRAY DESC
        `, [RESIDENT_A_ID]);

        const estado = async () =>
            ((await query.findDetailed(RESIDENT_A_UUID, [CONDO_A_UUID])) as any).modulockers[0].sentToModulocker;

        expect((await estado()).state).toBe('queued');

        // O que o serviço de fila do Delphi faz: expande a tarefa num comando.
        await harness.dataSource.query(`UPDATE MLTASKTRAY SET STTASK = 2 WHERE IDTASKTRAY = @0`, [tarefa.IDTASKTRAY]);
        const [comando] = await harness.dataSource.query(`
            INSERT INTO MLQUEUECMD ( DTCMD, STCMD, BODY, IDMCM ) VALUES ( GETDATE(), 0, '{"tid":601123,"action":0,"args":{}}', @0 );
            SELECT SCOPE_IDENTITY() AS ID;
        `, [MCM_A_ID]);
        await harness.dataSource.query(`
            INSERT INTO MLQUEUECMDTASKTRAY ( IDTASKTRAY, IDQUEUECMD ) VALUES ( @0, @1 )
        `, [tarefa.IDTASKTRAY, comando.ID]);

        expect((await estado()).state).toBe('sending');

        await harness.dataSource.query(`UPDATE MLQUEUECMD SET STCMD = 4 WHERE IDQUEUECMD = @0`, [comando.ID]);

        // Confirmação de outro comando do mesmo equipamento não vale para este.
        await harness.dataSource.query(`
            INSERT INTO MLMCMACTIONACK ( IDMCM, DTSYN, DTACK, STMCMACTIONACK, TID, STRESULT, ID )
            VALUES ( @0, GETUTCDATE(), GETUTCDATE(), 0, 999999, 0, @0 )
        `, [MCM_A_ID]);

        expect((await estado()).state).toBe('awaiting-confirmation');

        await harness.dataSource.query(`
            INSERT INTO MLMCMACTIONACK ( IDMCM, DTSYN, DTACK, STMCMACTIONACK, TID, STRESULT, ID )
            VALUES ( @0, GETUTCDATE(), GETUTCDATE(), 0, 601123, 0, @0 )
        `, [MCM_A_ID]);

        const final = await estado();

        expect(final.state).toBe('confirmed');
        expect(final.confirmedAt).toBeInstanceOf(Date);
    });

    it('o convite de um telefone novo cria o morador pronto para ativar no app', async () => {

        const { id } = await commands.invite(
            { phone: '55 11 90000-7001', modulockerIds: [MCM_A_UUID] },
            [CONDO_A_UUID],
        );

        const [criado] = await harness.dataSource.query(`
            SELECT U.IDUSUARIO, U.TELEFONE, U.ADDTOKEN, U.TOKENEMERGENCIAL, U.IDPARENTMCM, U.IDREST
            FROM MLUSUARIO U WHERE LOWER(CONVERT(VARCHAR(36), U.UUIDUSUARIO)) = @0
        `, [id]);

        expect(criado.TELEFONE).toBe('5511900007001');
        expect(criado.IDPARENTMCM).toBe(MCM_A_ID);
        expect(criado.TOKENEMERGENCIAL).toMatch(/^[0-8]{6}$/);
        expect(criado.IDREST).toBe(3);

        const complementos = await harness.dataSource.query(`
            SELECT C.IDTIPOCOMPLEMENTO, C.VLCOMPLEMENTO
            FROM MLUSUARIO_MLENDERECO UE JOIN MLCOMPLEMENTO C ON C.IDENDERECO = UE.IDENDERECO
            WHERE UE.IDUSUARIO = @0 AND UE.IDMCM = @1
        `, [criado.IDUSUARIO, MCM_A_ID]);

        expect(complementos.map((c) => [Number(c.IDTIPOCOMPLEMENTO), c.VLCOMPLEMENTO])).toEqual([[61, null]]);
        expect(await tasksOf(criado.IDUSUARIO)).toEqual([{ TPTASK: 1, STTASK: 0, IDUSUARIO: criado.IDUSUARIO }]);

        const detalhe = await query.findDetailed(id, [CONDO_A_UUID]) as any;

        expect(detalhe.activated).toBe(false);
        expect(detalhe.modulockers[0].sentToModulocker.state).toBe('waiting-activation');
    });

    it('o convite de quem já existe reaproveita o cadastro e não duplica o vínculo', async () => {

        await commands.invite({ phone: '5511900006001', modulockerIds: [MCM_A_UUID] }, [CONDO_A_UUID]);

        const vinculos = await harness.dataSource.query(`
            SELECT STUSUARIO FROM MLGRUPOUSUARIO_MLUSUARIO WHERE IDUSUARIO = @0
        `, [RESIDENT_A_ID]);

        // O MCM A não aprova sozinho: o vínculo volta a aguardar o síndico, como no Delphi.
        expect(vinculos).toEqual([{ STUSUARIO: 4 }]);

        const enderecos = await harness.dataSource.query(`
            SELECT IDENDERECO FROM MLUSUARIO_MLENDERECO WHERE IDUSUARIO = @0
        `, [RESIDENT_A_ID]);

        expect(enderecos).toHaveLength(1);
    });

    it('o convite em modulocker de outro condomínio é não encontrado', async () => {

        await expect(commands.invite({ phone: '5511900007002', modulockerIds: [MCM_B_UUID] }, [CONDO_A_UUID]))
            .rejects.toBeInstanceOf(CondoAdminUserNotFoundError);

        const [{ n }] = await harness.dataSource.query(`SELECT COUNT(*) n FROM MLUSUARIO WHERE TELEFONE = '5511900007002'`);
        expect(n).toBe(0);
    });

    it('a remoção marca o vínculo como removido e o morador some da gestão', async () => {

        await commands.remove(RESIDENT_A_UUID, MCM_A_UUID, [CONDO_A_UUID]);

        const [vinculo] = await harness.dataSource.query(`
            SELECT STUSUARIO FROM MLGRUPOUSUARIO_MLUSUARIO WHERE IDUSUARIO = @0
        `, [RESIDENT_A_ID]);

        expect(vinculo.STUSUARIO).toBe(2);

        await expect(query.findByUuid(RESIDENT_A_UUID, [CONDO_A_UUID]))
            .rejects.toBeInstanceOf(CondoAdminUserNotFoundError);
    });
});
