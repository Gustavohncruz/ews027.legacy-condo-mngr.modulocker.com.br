import { DataSource } from 'typeorm';
import { ModulockerDispatchStatusService } from 'src/common/services/delphi/condo-admin/modulocker-dispatch-status.service';
import {
    CondoAdminModulockerNotFoundError,
    CondoAdminModulockerRefusedError,
    CondoAdminModulockerUsersSendService,
} from 'src/common/services/delphi/condo-admin/condo-admin-modulocker-users-send.service';
import { Ews027Harness, bootstrapEws027Harness, seed } from '../fixtures/ews027-mssql-harness';
import {
    CONDO_A_UUID,
    CONDO_B_UUID,
    MCM_A_ID,
    MCM_A_UUID,
    MCM_B_ID,
    MCM_B_UUID,
    seedCondoAdminUsers,
} from '../fixtures/condo-admin-user.fixture';

/**
 * O envio forçado de usuários contra **MSSQL real**.
 *
 * O que só o banco prova: que a busca do síndico roda sobre as tabelas do
 * Delphi, que a tarefa nasce com a forma que a fila expande, e que o andamento
 * segue aquela tarefa até a confirmação do `tid`.
 */

jest.setTimeout(600_000);

describe('Envio forçado de usuários ao modulocker do legado (integração · MSSQL)', () => {

    let harness: Ews027Harness;
    let service: CondoAdminModulockerUsersSendService;

    /** O síndico do condomínio A, com o endereço que o Delphi exige para achá-lo. */
    const SINDICO_A_ID = 6010;

    beforeAll(async () => {

        harness = await bootstrapEws027Harness();
        await seedCondoAdminUsers(harness.dataSource);

        await harness.dataSource.query(`UPDATE MLMCM SET IP = '10.0.0.1' WHERE IDMCM = @0`, [MCM_A_ID]);
        await seed(harness.dataSource, async (insert) => {
            await insert('MLENDERECO', { IDENDERECO: 6110, LOGRADOURO: 'RUA A', NUMERO: '10', BAIRRO: 'CENTRO', CEP: '01001000' });
            await insert('MLUSUARIO_MLENDERECO', { IDENDERECO: 6110, IDUSUARIO: SINDICO_A_ID, IDMCM: MCM_A_ID });
        });

        const dataSource: DataSource = harness.dataSource;
        service = new CondoAdminModulockerUsersSendService(dataSource, new ModulockerDispatchStatusService(dataSource));
    }, 600_000);

    afterAll(async () => {
        if (harness) await harness.stop();
    });

    it('o gestor não alcança modulocker de outro condomínio', async () => {

        await expect(service.send(MCM_B_UUID, [CONDO_A_UUID])).rejects.toBeInstanceOf(CondoAdminModulockerNotFoundError);
        await expect(service.status(MCM_B_UUID, [CONDO_A_UUID])).rejects.toBeInstanceOf(CondoAdminModulockerNotFoundError);
    });

    it('recusa o modulocker sem IP, como o Delphi', async () => {

        await expect(service.send(MCM_B_UUID, [CONDO_B_UUID])).rejects.toBeInstanceOf(CondoAdminModulockerRefusedError);

        const tarefas = await harness.dataSource.query(`SELECT 1 FROM MLTASKTRAY WHERE IDMCM = @0`, [MCM_B_ID]);
        expect(tarefas).toHaveLength(0);
    });

    it('grava a tarefa de usuários do modulocker e segue até a confirmação do tid', async () => {

        const pedido = await service.send(MCM_A_UUID, [CONDO_A_UUID]);

        expect(pedido.modulockerId).toBe(MCM_A_UUID);
        expect(pedido.sentToModulocker.state).toBe('queued');

        const [tarefa] = await harness.dataSource.query(`
            SELECT IDTASKTRAY, TPTASK, STTASK, IDUSUARIO, IDMCM FROM MLTASKTRAY WHERE IDMCM = @0
        `, [MCM_A_ID]);

        expect(tarefa).toMatchObject({ TPTASK: 1, STTASK: 0, IDUSUARIO: SINDICO_A_ID, IDMCM: MCM_A_ID });

        await harness.dataSource.query(`UPDATE MLTASKTRAY SET STTASK = 2 WHERE IDTASKTRAY = @0`, [tarefa.IDTASKTRAY]);
        expect((await service.status(MCM_A_UUID, [CONDO_A_UUID])).sentToModulocker.state).toBe('not-dispatched');

        const [comando] = await harness.dataSource.query(`
            INSERT INTO MLQUEUECMD ( DTCMD, STCMD, BODY, IDMCM ) VALUES ( GETDATE(), 4, '{"tid":601777,"action":0,"args":{}}', @0 );
            SELECT CAST(SCOPE_IDENTITY() AS INT) ID;
        `, [MCM_A_ID]);
        await harness.dataSource.query(`
            INSERT INTO MLQUEUECMDTASKTRAY ( IDTASKTRAY, IDQUEUECMD ) VALUES ( @0, @1 )
        `, [tarefa.IDTASKTRAY, comando.ID]);

        expect((await service.status(MCM_A_UUID, [CONDO_A_UUID])).sentToModulocker.state).toBe('awaiting-confirmation');

        await harness.dataSource.query(`
            INSERT INTO MLMCMACTIONACK ( IDMCM, DTSYN, DTACK, STMCMACTIONACK, TID, STRESULT, ID )
            VALUES ( @0, GETUTCDATE(), GETUTCDATE(), 0, 601777, 0, @0 )
        `, [MCM_A_ID]);

        const final = await service.status(MCM_A_UUID, undefined);
        expect(final.sentToModulocker.state).toBe('confirmed');
        expect(final.sentToModulocker.confirmedAt).toBeInstanceOf(Date);
    });
});
