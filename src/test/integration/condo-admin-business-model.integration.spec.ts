import { DataSource } from 'typeorm';
import { ModulockerDispatchStatusService } from 'src/common/services/delphi/condo-admin/modulocker-dispatch-status.service';
import {
    CondoAdminBusinessModelConflictError,
    CondoAdminBusinessModelNotFoundError,
    CondoAdminBusinessModelService,
} from 'src/common/services/delphi/condo-admin/condo-admin-business-model.service';
import { Ews027Harness, bootstrapEws027Harness } from '../fixtures/ews027-mssql-harness';
import {
    CONDO_A_UUID,
    MCM_A_ID,
    MCM_A_UUID,
    MCM_B_ID,
    MCM_B_UUID,
    seedCondoAdminUsers,
} from '../fixtures/condo-admin-user.fixture';

/**
 * O business model contra **MSSQL real**.
 *
 * O que só o banco prova: que as escritas rodam sobre `MLPARAMETROOPERACIONAL`,
 * que a chave casa sem distinção de caixa como na base em uso, que a tarefa de
 * configuração nasce junto com cada escrita, e que o andamento segue a tarefa
 * até a confirmação da ação 5 pelo `tid`.
 */

jest.setTimeout(600_000);

describe('Business model do modulocker do legado (integração · MSSQL)', () => {

    let harness: Ews027Harness;
    let service: CondoAdminBusinessModelService;

    const parametrosDe = (idMcm: number) => harness.dataSource.query(`
        SELECT CHAVE, VALOR FROM MLPARAMETROOPERACIONAL WHERE IDMCM = @0 ORDER BY CHAVE
    `, [idMcm]);

    const tarefasDe = (idMcm: number) => harness.dataSource.query(`
        SELECT IDTASKTRAY, TPTASK, STTASK, IDMCM FROM MLTASKTRAY WHERE IDMCM = @0 AND TPTASK = 2 ORDER BY IDTASKTRAY
    `, [idMcm]);

    beforeAll(async () => {

        harness = await bootstrapEws027Harness();
        await seedCondoAdminUsers(harness.dataSource);

        await harness.dataSource.query(`UPDATE MLMCM SET IP = '10.0.0.1' WHERE IDMCM = @0`, [MCM_A_ID]);
        await harness.dataSource.query(`
            INSERT INTO MLPARAMETROOPERACIONAL ( CHAVE, IDMCM, VALOR ) VALUES ( 'TIMETOPICK', @0, '30' ), ( 'TIMETOPICK', @1, '30' )
        `, [MCM_A_ID, MCM_B_ID]);

        const dataSource: DataSource = harness.dataSource;
        service = new CondoAdminBusinessModelService(dataSource, new ModulockerDispatchStatusService(dataSource));
    }, 600_000);

    afterAll(async () => {
        if (harness) await harness.stop();
    });

    it('o gestor não alcança o business model de outro condomínio', async () => {

        await expect(service.find(MCM_B_UUID, [CONDO_A_UUID])).rejects.toBeInstanceOf(CondoAdminBusinessModelNotFoundError);
        await expect(service.update(MCM_B_UUID, 'TIMETOPICK', '99', [CONDO_A_UUID]))
            .rejects.toBeInstanceOf(CondoAdminBusinessModelNotFoundError);

        expect(await parametrosDe(MCM_B_ID)).toEqual([{ CHAVE: 'TIMETOPICK', VALOR: '30' }]);
        expect(await tarefasDe(MCM_B_ID)).toHaveLength(0);
    });

    it('cria, altera e remove, cada escrita com a sua tarefa de configuração', async () => {

        await service.create(MCM_A_UUID, { key: 'SIRENMODE', value: '0' }, [CONDO_A_UUID]);
        await service.update(MCM_A_UUID, 'timetopick', '45', [CONDO_A_UUID]);

        const lida = await service.find(MCM_A_UUID, [CONDO_A_UUID]);
        expect(lida.parameters).toEqual([
            { key: 'SIRENMODE', value: '0' },
            { key: 'TIMETOPICK', value: '45' },
        ]);

        await service.remove(MCM_A_UUID, 'SIRENMODE', [CONDO_A_UUID]);

        expect(await parametrosDe(MCM_A_ID)).toEqual([{ CHAVE: 'TIMETOPICK', VALOR: '45' }]);

        const tarefas = await tarefasDe(MCM_A_ID);
        expect(tarefas).toHaveLength(3);
        expect(tarefas.every((t) => t.STTASK === 0 && t.IDMCM === MCM_A_ID)).toBe(true);
    });

    it('chave repetida é recusada e não deixa tarefa', async () => {

        const antes = (await tarefasDe(MCM_A_ID)).length;

        await expect(service.create(MCM_A_UUID, { key: 'timetopick', value: '1' }, [CONDO_A_UUID]))
            .rejects.toBeInstanceOf(CondoAdminBusinessModelConflictError);

        expect(await tarefasDe(MCM_A_ID)).toHaveLength(antes);
    });

    it('o andamento segue a última tarefa até a confirmação da ação 5 pelo tid', async () => {

        const pedido = await service.send(MCM_A_UUID, [CONDO_A_UUID]);
        expect(pedido.sentToModulocker.state).toBe('queued');

        const tarefa = (await tarefasDe(MCM_A_ID)).pop();
        await harness.dataSource.query(`UPDATE MLTASKTRAY SET STTASK = 2 WHERE IDTASKTRAY = @0`, [tarefa.IDTASKTRAY]);

        const [comando] = await harness.dataSource.query(`
            INSERT INTO MLQUEUECMD ( DTCMD, STCMD, BODY, IDMCM ) VALUES ( GETDATE(), 4, '{"tid": 601555,"action":5,"args":{}}', @0 );
            SELECT CAST(SCOPE_IDENTITY() AS INT) ID;
        `, [MCM_A_ID]);
        await harness.dataSource.query(`
            INSERT INTO MLQUEUECMDTASKTRAY ( IDTASKTRAY, IDQUEUECMD ) VALUES ( @0, @1 )
        `, [tarefa.IDTASKTRAY, comando.ID]);

        // A confirmação de usuários com o mesmo tid não vale para a configuração.
        await harness.dataSource.query(`
            INSERT INTO MLMCMACTIONACK ( IDMCM, DTSYN, DTACK, STMCMACTIONACK, TID, STRESULT, ID )
            VALUES ( @0, GETUTCDATE(), GETUTCDATE(), 0, 601555, 0, @0 )
        `, [MCM_A_ID]);
        expect((await service.find(MCM_A_UUID, [CONDO_A_UUID])).sentToModulocker.state).toBe('awaiting-confirmation');

        await harness.dataSource.query(`
            INSERT INTO MLMCMACTIONACK ( IDMCM, DTSYN, DTACK, STMCMACTIONACK, TID, STRESULT, ID )
            VALUES ( @0, GETUTCDATE(), GETUTCDATE(), 5, 601555, 0, @0 )
        `, [MCM_A_ID]);

        const final = await service.find(MCM_A_UUID, undefined);
        expect(final.sentToModulocker.state).toBe('confirmed');
        expect(final.sentToModulocker.confirmedAt).toBeInstanceOf(Date);
    });
});
