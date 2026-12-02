import { ModulockerDispatchStatusService } from 'src/common/services/delphi/condo-admin/modulocker-dispatch-status.service';
import { CondoAdminModulockerUsersSendService } from 'src/common/services/delphi/condo-admin/condo-admin-modulocker-users-send.service';
import {
    RegistryCommandService,
    RegistryRefusedError,
} from 'src/common/services/delphi/condo-admin-registry/registry-command.service';
import {
    RegistryModulockerNotFoundError,
    RegistryQueryService,
} from 'src/common/services/delphi/condo-admin-registry/registry-query.service';
import { RegistryDeviceService } from 'src/common/services/delphi/condo-admin-registry/registry-device.service';
import { Ews027Harness, bootstrapEws027Harness, seed } from '../fixtures/ews027-mssql-harness';
import { MCM_A_ID, MCM_A_UUID, MCM_B_UUID } from '../fixtures/condo-admin-user.fixture';
import { seedRegistry } from '../fixtures/condo-admin-registry.fixture';

/**
 * Incluir armário, normalizar porta, última comunicação e o menu "Enviar" do
 * MCMManut contra **MSSQL real**.
 *
 * O que só o banco prova: a numeração das TAGs continuando a do modulocker
 * com a controladora em 255, a unidade lógica e os grupos que nascem com o
 * armário, as duas linhas que o relatório de box com defeito grava na fila de
 * comandos, e a tarefa de configuração com o síndico do modulocker.
 */

jest.setTimeout(600_000);

describe('Cadastro do legado: armários e comandos (integração · MSSQL)', () => {

    const MCM_C_UUID = '73737373-0000-4000-8000-000000000603';

    let harness: Ews027Harness;
    let commands: RegistryCommandService;
    let query: RegistryQueryService;
    let device: RegistryDeviceService;

    beforeAll(async () => {

        harness = await bootstrapEws027Harness();
        await seedRegistry(harness.dataSource);

        await harness.dataSource.query(`
            CREATE TABLE MLNOTIFTYPE ( TPNOTIF INT PRIMARY KEY, DSNOTIFTYPE VARCHAR(100), DSNOTIFTYPEEXT VARCHAR(300) );
            CREATE TABLE MLNOTIFTAG ( TGNOTIF INT PRIMARY KEY, DSNOTIFTAG VARCHAR(100), DSNOTIFTAGEXT VARCHAR(300) );
            CREATE TABLE MLNOTIFCODE ( CDNOTIF INT PRIMARY KEY, DSNOTIFCODE VARCHAR(100), DSNOTIFCODEEXT VARCHAR(300) );
            CREATE TABLE MLNOTIFBOXDEFEITO (
                IDNOTIFBOXDEFEITO INT IDENTITY(1,1) PRIMARY KEY, IDBOX INT NULL, IDMCM INT NULL, BOXNORMALIZADO INT NULL
            );
        `);

        await seed(harness.dataSource, async (insert) => {
            await insert('MLNOTIFTYPE', { TPNOTIF: 1, DSNOTIFTYPE: 'EVENTO' });
            await insert('MLNOTIFTAG', { TGNOTIF: 1, DSNOTIFTAG: 'PORTA' });
            await insert('MLNOTIFTAG', { TGNOTIF: 2, DSNOTIFTAG: 'REDE' });
            await insert('MLNOTIFCODE', { CDNOTIF: 1, DSNOTIFCODEEXT: 'PORTA ABERTA' });
            await insert('MLNOTIFCODE', { CDNOTIF: 2, DSNOTIFCODEEXT: 'CONEXAO PERDIDA' });
            await insert('MLNOTIFMCM', { IDNOTIFMCM: 9001, TPNOTIF: 1, TGNOTIF: 1, CDNOTIF: 1, IDBOX: 7202, IDMCM: MCM_A_ID, DTCOMM: new Date('2026-10-01T12:00:00Z'), OBJ: '{"box":2}' });
            await insert('MLNOTIFMCM', { IDNOTIFMCM: 9002, TPNOTIF: 1, TGNOTIF: 2, CDNOTIF: 2, IDMCM: MCM_A_ID, DTCOMM: new Date('2026-10-02T12:00:00Z') });
            await insert('MLNOTIFBOXDEFEITO', { IDBOX: 7202, IDMCM: MCM_A_ID, BOXNORMALIZADO: 0 });
            // O síndico do modulocker A, que o envio de configuração leva em IDUSUARIO.
            await insert('MLUSUARIO_MLENDERECO', { IDENDERECO: 6101, IDUSUARIO: 6010, IDMCM: MCM_A_ID });
            // Um modulocker sem armário nenhum: o primeiro armário cria os grupos.
            await insert('MLMCM', { IDMCM: 603, SNMCM: 'MCM-ADM-C', DSMCM: 'PORTARIA C', STMCM: 0, IDINSTALL: 62, UUIDMCM: MCM_C_UUID });
        });

        const dispatch = new ModulockerDispatchStatusService(harness.dataSource);

        commands = new RegistryCommandService(harness.dataSource, dispatch);
        query = new RegistryQueryService(harness.dataSource);
        device = new RegistryDeviceService(
            harness.dataSource, dispatch, new CondoAdminModulockerUsersSendService(harness.dataSource, dispatch),
        );
    }, 600_000);

    afterAll(async () => {
        if (harness) await harness.stop();
    });

    it('o armário novo continua as TAGs do modulocker, com a controladora em 255', async () => {

        const tarefasAntes = Number((await harness.dataSource.query(`
            SELECT COUNT(*) total FROM MLTASKTRAY WHERE IDMCM = @0 AND TPTASK = 2
        `, [MCM_A_ID]))[0].total);

        const idModule = await commands.addModule(MCM_A_UUID, { templateId: 71, description: 'Módulo três', notes: 'lateral' });

        const ficha: any = await query.find(MCM_A_UUID);
        const novo = ficha.modules.find((module) => module.legacyId === idModule);

        expect(novo).toEqual(expect.objectContaining({
            order: 3,
            bridgeAddr: 3,
            description: 'MÓDULO TRÊS',
            notes: 'LATERAL',
            serialNumber: '1',
            template: { id: 71, name: 'MOD-TESTE' },
        }));
        expect(novo.logicalUnit).toEqual(expect.objectContaining({ description: 'PORTARIA A', status: 0 }));
        expect(novo.boxes.map((box) => [box.tag, box.number, box.row, box.column, box.parameter.id]))
            .toEqual([[3, 1, 1, 1, 1], [255, 2, 2, 1, 1]]);

        const [dono] = await harness.dataSource.query(`
            SELECT IDOWNER FROM MLOWNER_MLUNIDADELOGICA WHERE IDUNIDADELOGICA = @0
        `, [novo.logicalUnit.legacyId]);
        expect(Number(dono.IDOWNER)).toBe(61);

        // Os grupos já existiam: nada de novo.
        expect(ficha.userGroup.legacyId).toBe(6100);
        expect(Number((await harness.dataSource.query(`
            SELECT COUNT(*) total FROM MLTASKTRAY WHERE IDMCM = @0 AND TPTASK = 2
        `, [MCM_A_ID]))[0].total)).toBe(tarefasAntes + 1);
    });

    it('o segundo armário pega o SNMODULE seguinte e a ordem pedida', async () => {

        const idModule = await commands.addModule(MCM_A_UUID, { templateId: 71, order: 7 });

        const ficha: any = await query.find(MCM_A_UUID);
        const novo = ficha.modules.find((module) => module.legacyId === idModule);

        expect(novo).toEqual(expect.objectContaining({ order: 7, bridgeAddr: 7, serialNumber: '2' }));
        expect(novo.boxes.map((box) => box.tag)).toEqual([4, 255]);
    });

    it('o primeiro armário de um modulocker cria o grupo, o de backoffice e o usuário automático', async () => {

        await commands.addModule(MCM_C_UUID, { templateId: 71 });

        const ficha: any = await query.find(MCM_C_UUID);

        expect(ficha.modules).toHaveLength(1);
        expect(ficha.modules[0].description).toBe('MOD-TESTE');
        expect(ficha.modules[0].boxes.map((box) => box.tag)).toEqual([1, 255]);
        expect(ficha.userGroup).toEqual(expect.objectContaining({
            name: 'CONDOMINIO B : PORTARIA C',
            backoffice: expect.objectContaining({ name: 'CONDOMINIO B : PORTARIA C' }),
        }));

        const [automatico] = await harness.dataSource.query(`
            SELECT U.NMUSUARIO, GU.FLUSERADM FROM MLGRUPOUSUARIO_MLUSUARIO GU JOIN MLUSUARIO U ON U.IDUSUARIO = GU.IDUSUARIO
            WHERE GU.IDGRUPOUSUARIO = @0
        `, [ficha.userGroup.legacyId]);
        expect(automatico.NMUSUARIO).toBeNull();
        expect(Number(automatico.FLUSERADM)).toBe(1);

        const [grupo] = await harness.dataSource.query(`
            SELECT IDOWNER, IDUNIDADELOGICA FROM MLGRUPOUSUARIO WHERE IDGRUPOUSUARIO = @0
        `, [ficha.userGroup.legacyId]);
        expect(grupo).toEqual({ IDOWNER: 62, IDUNIDADELOGICA: ficha.modules[0].logicalUnit.legacyId });
    });

    it('modelo que não existe é recusado sem gravar nada', async () => {

        const antes = Number((await harness.dataSource.query(`SELECT COUNT(*) total FROM MLMODULE`))[0].total);

        await expect(commands.addModule(MCM_A_UUID, { templateId: 999 })).rejects.toBeInstanceOf(RegistryRefusedError);
        await expect(commands.addModule(MCM_A_UUID, { templateId: 71, order: 0 })).rejects.toBeInstanceOf(RegistryRefusedError);

        expect(Number((await harness.dataSource.query(`SELECT COUNT(*) total FROM MLMODULE`))[0].total)).toBe(antes);
    });

    it('normalizar a porta grava a ação 1 e o comando 7, e marca o defeito como normalizado', async () => {

        const view = await device.normalizeBox(MCM_A_UUID, 2);

        expect(view.queued.map((row) => row.url)).toEqual([`/action/v1/${MCM_A_ID}`, `/command/v1/${MCM_A_ID}`]);

        const fila = await harness.dataSource.query(`
            SELECT URL, BODY, HEADER, HOST, IDMCM, STCMD FROM MLQUEUECMD WHERE IDQUEUECMD IN ( @0, @1 ) ORDER BY IDQUEUECMD
        `, view.queued.map((row) => row.legacyId));

        expect(fila.map((row) => [row.HOST, row.HEADER, row.IDMCM, row.STCMD]))
            .toEqual([['10.0.0.1', 'token=0123456789ABCDEF', MCM_A_ID, 0], ['10.0.0.1', 'token=0123456789ABCDEF', MCM_A_ID, 0]]);
        expect(JSON.parse(fila[0].BODY)).toEqual({
            tid: view.queued[0].tid, action: 1, args: { list: [{ tag: 2, scenario: 1 }] },
        });
        expect(JSON.parse(fila[1].BODY)).toEqual({ tid: view.queued[1].tid, command: 7, args: { box: 2 } });

        const [defeito] = await harness.dataSource.query(`SELECT BOXNORMALIZADO FROM MLNOTIFBOXDEFEITO WHERE IDBOX = 7202`);
        expect(defeito.BOXNORMALIZADO).toBe(1);
    });

    it('normalizar porta que não existe é 404, e modulocker sem IP é recusado', async () => {

        await expect(device.normalizeBox(MCM_A_UUID, 99)).rejects.toBeInstanceOf(RegistryModulockerNotFoundError);
        await expect(device.normalizeBox(MCM_B_UUID, 1)).rejects.toBeInstanceOf(RegistryRefusedError);
    });

    it('a última comunicação vem da mais nova, com a busca do form', async () => {

        expect(await query.notifications(MCM_A_UUID)).toEqual([
            expect.objectContaining({ legacyId: 9002, tag: 'REDE', description: 'CONEXAO PERDIDA', box: null }),
            expect.objectContaining({ legacyId: 9001, tag: 'PORTA', description: 'PORTA ABERTA', box: 2, payload: '{"box":2}' }),
        ]);
        expect((await query.notifications(MCM_A_UUID, '2')).map((row) => row.legacyId)).toEqual([9001]);
        expect((await query.notifications(MCM_A_UUID, 'conexao')).map((row) => row.legacyId)).toEqual([9002]);
    });

    it('enviar configuração e reset gravam a tarefa de configuração com o síndico', async () => {

        const view = await device.sendConfig(MCM_A_UUID, 'reset');

        expect(view).toEqual(expect.objectContaining({ modulockerId: MCM_A_UUID, kind: 'config' }));
        expect(view.sentToModulocker.state).toBe('queued');

        const [tarefa] = await harness.dataSource.query(`
            SELECT TOP 1 TPTASK, STTASK, IDUSUARIO, OBS FROM MLTASKTRAY WHERE IDMCM = @0 ORDER BY IDTASKTRAY DESC
        `, [MCM_A_ID]);
        expect(tarefa).toEqual({ TPTASK: 2, STTASK: 0, IDUSUARIO: 6010, OBS: 'Manutenção do cadastro legado: reset' });

        await expect(device.sendConfig(MCM_B_UUID, 'configuração')).rejects.toBeInstanceOf(RegistryRefusedError);
    });

    it('enviar usuários é o mesmo envio da gestão do condomínio', async () => {

        const view = await device.sendUsers(MCM_A_UUID);

        expect(view).toEqual(expect.objectContaining({ modulockerId: MCM_A_UUID, kind: 'users' }));
        expect((await device.sendStatus(MCM_A_UUID, 'users')).sentToModulocker.state).toBe('queued');
        await expect(device.sendUsers(MCM_B_UUID)).rejects.toBeInstanceOf(RegistryRefusedError);
    });
});
