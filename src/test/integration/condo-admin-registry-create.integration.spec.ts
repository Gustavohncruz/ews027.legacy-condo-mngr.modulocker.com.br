import { ModulockerDispatchStatusService } from 'src/common/services/delphi/condo-admin/modulocker-dispatch-status.service';
import {
    RegistryCommandService,
    RegistryConflictError,
    RegistryNewModulocker,
    RegistryRefusedError,
} from 'src/common/services/delphi/condo-admin-registry/registry-command.service';
import { RegistryQueryService } from 'src/common/services/delphi/condo-admin-registry/registry-query.service';
import { Ews027Harness, bootstrapEws027Harness } from '../fixtures/ews027-mssql-harness';
import { TIPO_APTO } from '../fixtures/condo-admin-user.fixture';
import { seedRegistry } from '../fixtures/condo-admin-registry.fixture';

/**
 * A inclusão de modulocker contra **MSSQL real**, com o que o Incluir e o
 * Salvar do MCMManut gravam: endereços, owner, condomínio, modulocker com o
 * serial e os padrões do form, tipos de complemento, armários com o nome do
 * modelo, os parâmetros dos combos de entrega, grupos e o usuário automático.
 */

jest.setTimeout(600_000);

describe('Cadastro do legado: inclusão (integração · MSSQL)', () => {

    let harness: Ews027Harness;
    let commands: RegistryCommandService;
    let query: RegistryQueryService;

    const corpo = (extra: Partial<RegistryNewModulocker> = {}): RegistryNewModulocker => ({
        razaoSocial: 'Condomínio Jardim das Águas',
        cnpj: '12.345.678/0001-90',
        address: { street: 'Rua das Flores', number: '100', district: 'Centro', zipCode: '01001-000', cityId: 7101 },
        ip: '10.0.0.9',
        complementTypeIds: [TIPO_APTO],
        modules: [{ templateId: 71, description: 'Módulo 1' }, { templateId: 71 }],
        ...extra,
    });

    beforeAll(async () => {

        harness = await bootstrapEws027Harness();
        await seedRegistry(harness.dataSource);

        commands = new RegistryCommandService(harness.dataSource, new ModulockerDispatchStatusService(harness.dataSource));
        query = new RegistryQueryService(harness.dataSource);
    }, 600_000);

    afterAll(async () => {
        if (harness) await harness.stop();
    });

    it('grava a ficha inteira, com os padrões e o serial do MCMManut', async () => {

        const uuid = await commands.createModulocker(corpo());
        const ficha: any = await query.find(uuid);

        expect(ficha).toEqual(expect.objectContaining({
            description: 'CONDOMINIO JARDIM DAS AGUAS',
            cahtaValidityMinutes: 1440,
            automaticApprove: true,
            ip: '10.0.0.9',
        }));
        expect(ficha.serialNumber).toMatch(/^[0-9A-F]{14}$/);
        expect(parseInt(ficha.serialNumber, 16) % 2 ** 18).toBe(ficha.legacyId);
        expect(ficha.label).toMatch(new RegExp(`^\\d{8}0A${String(ficha.legacyId).padStart(6, '0')}$`));

        expect(ficha.complementTypes.map((type) => [type.id, type.order])).toEqual([[TIPO_APTO, 1]]);
        expect(ficha.modules.map((module) => [module.order, module.bridgeAddr, module.description, module.boxes.map((box) => box.tag)]))
            .toEqual([[1, 1, 'MÓDULO 1', [1, 255]], [2, 2, 'MOD-TESTE', [2, 255]]]);
        const grupo = 'CONDOMINIO JARDIM DAS AGUAS : CONDOMINIO JARDIM DAS AGUAS'.substring(0, 50);
        expect(ficha.userGroup).toEqual(expect.objectContaining({
            name: grupo,
            backoffice: expect.objectContaining({ name: grupo }),
        }));

        const idMcm = ficha.legacyId;

        const [mcm] = await harness.dataSource.query(`
            SELECT M.CONNID, M.STMCM, M.IDPARCEIRO, M.IDMODALIDADE, M.IDTIPOCONTRATO, M.IDTIPOPORTARIA,
                   M.IDTIPOREDE, M.FLBLOCKCADEIRANTE, M.ISBROKER_MODULOCKER, M.PROTOBUFFER,
                   I.DSINSTALL, I.IDSITE, O.RAZAOSOCIAL, O.CNPJ, O.IDENDERECO ownerAddress, M.IDENDERECO mcmAddress,
                   E.LOGRADOURO, E.CEP, E.IDCIDADE
            FROM MLMCM M JOIN MLINSTALL I ON I.IDINSTALL = M.IDINSTALL
                JOIN MLOWNER O ON O.IDOWNER = I.IDOWNER JOIN MLENDERECO E ON E.IDENDERECO = O.IDENDERECO
            WHERE M.IDMCM = @0
        `, [idMcm]);

        expect(mcm).toEqual(expect.objectContaining({
            CONNID: 'bc:dd:c2:d1:b8:ae',
            STMCM: 0,
            DSINSTALL: 'CONDOMINIO JARDIM DAS AGUAS',
            RAZAOSOCIAL: 'CONDOMINIO JARDIM DAS AGUAS',
            CNPJ: '12345678000190',
            LOGRADOURO: 'Rua das Flores',
            CEP: '01001000',
        }));
        expect([mcm.IDPARCEIRO, mcm.IDMODALIDADE, mcm.IDTIPOCONTRATO, mcm.IDTIPOPORTARIA].map(Number)).toEqual([1, 1, 1, 1]);
        expect([mcm.IDTIPOREDE, mcm.FLBLOCKCADEIRANTE, mcm.ISBROKER_MODULOCKER, mcm.PROTOBUFFER].map(Number)).toEqual([0, 0, 1, 0]);
        expect(mcm.IDSITE).toMatch(/^CJDA-\d{6}$/);
        expect(mcm.ownerAddress).not.toBe(mcm.mcmAddress);

        const parametros = await harness.dataSource.query(`
            SELECT CHAVE, VALOR FROM MLMCMPARAMETER WHERE IDMCM = @0 ORDER BY CHAVE
        `, [idMcm]);
        expect(parametros).toEqual([{ CHAVE: 'VIEW QRCODE', VALOR: '1' }]);

        const [usuario] = await harness.dataSource.query(`
            SELECT U.NMUSUARIO, U.TELEFONE, GU.FLUSERADM, GU.STUSUARIO, GU.IDGRUPOUSUARIO, UE.IDENDERECO,
                   ( SELECT COUNT(*) FROM MLCOMPLEMENTO C WHERE C.IDENDERECO = UE.IDENDERECO AND C.IDTIPOCOMPLEMENTO = @1 ) complementos
            FROM MLUSUARIO_MLENDERECO UE JOIN MLUSUARIO U ON U.IDUSUARIO = UE.IDUSUARIO
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU ON GU.IDUSUARIO = U.IDUSUARIO
            WHERE UE.IDMCM = @0
        `, [idMcm, TIPO_APTO]);
        expect(usuario.NMUSUARIO).toBeNull();
        expect(usuario.TELEFONE).toMatch(/^\d+$/);
        expect([Number(usuario.FLUSERADM), Number(usuario.STUSUARIO), Number(usuario.complementos)]).toEqual([1, 0, 1]);
        expect(Number(usuario.IDGRUPOUSUARIO)).toBe(ficha.userGroup.legacyId);
        expect(usuario.IDENDERECO).not.toBe(mcm.mcmAddress);

        const operacionais = await harness.dataSource.query(`
            SELECT CHAVE, VALOR FROM MLPARAMETROOPERACIONAL WHERE IDMCM = @0 ORDER BY CHAVE
        `, [idMcm]);
        expect(operacionais).toEqual([{ CHAVE: 'ENTREGADOR', VALOR: '1' }, { CHAVE: 'REGULARDELIVERYMODE', VALOR: '1' }]);

        const [tarefa] = await harness.dataSource.query(`
            SELECT COUNT(*) total FROM MLTASKTRAY WHERE IDMCM = @0 AND TPTASK = 2
        `, [idMcm]);
        expect(Number(tarefa.total)).toBe(1);
    });

    it('site repetido é 409, e corpo incompleto é recusado sem gravar nada', async () => {

        const antes = Number((await harness.dataSource.query(`SELECT COUNT(*) total FROM MLMCM`))[0].total);

        await expect(commands.createModulocker(corpo({ site: 'SITE-A' }))).rejects.toBeInstanceOf(RegistryConflictError);
        await expect(commands.createModulocker(corpo({ modules: [] }))).rejects.toBeInstanceOf(RegistryRefusedError);
        await expect(commands.createModulocker(corpo({ address: { ...corpo().address, cityId: 999 } })))
            .rejects.toBeInstanceOf(RegistryRefusedError);
        await expect(commands.createModulocker(corpo({ site: 'NOVO-1', modules: [{ templateId: 999 }] })))
            .rejects.toBeInstanceOf(RegistryRefusedError);

        expect(Number((await harness.dataSource.query(`SELECT COUNT(*) total FROM MLMCM`))[0].total)).toBe(antes);
        expect(Number((await harness.dataSource.query(`SELECT COUNT(*) total FROM MLINSTALL WHERE IDSITE = 'NOVO-1'`))[0].total)).toBe(0);
    });

    it('sem IP o modulocker nasce em 127.0.0.1, e sem CNPJ o owner recebe o padrão do form', async () => {

        const uuid = await commands.createModulocker(corpo({ razaoSocial: 'Edifício Sem Rede', ip: undefined, cnpj: undefined }));
        const ficha: any = await query.find(uuid);

        expect(ficha.ip).toBe('127.0.0.1');
        expect(ficha.owner.cnpj).toBe('99999999999999');

        const [tarefa] = await harness.dataSource.query(`
            SELECT COUNT(*) total FROM MLTASKTRAY WHERE IDMCM = @0 AND TPTASK = 2
        `, [ficha.legacyId]);
        expect(Number(tarefa.total)).toBe(1);
    });

    it('com IP 0.0.0.0, nada vai para a fila', async () => {

        const uuid = await commands.createModulocker(corpo({ razaoSocial: 'Edifício Desligado', ip: '0.0.0.0' }));
        const ficha: any = await query.find(uuid);

        const [tarefa] = await harness.dataSource.query(`
            SELECT COUNT(*) total FROM MLTASKTRAY WHERE IDMCM = @0
        `, [ficha.legacyId]);
        expect(Number(tarefa.total)).toBe(0);
    });
});
