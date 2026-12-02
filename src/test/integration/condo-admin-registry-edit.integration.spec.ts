import { ModulockerDispatchStatusService } from 'src/common/services/delphi/condo-admin/modulocker-dispatch-status.service';
import {
    RegistryCommandService,
    RegistryConflictError,
    RegistryRefusedError,
} from 'src/common/services/delphi/condo-admin-registry/registry-command.service';
import {
    RegistryModulockerNotFoundError,
    RegistryQueryService,
} from 'src/common/services/delphi/condo-admin-registry/registry-query.service';
import { Ews027Harness, bootstrapEws027Harness } from '../fixtures/ews027-mssql-harness';
import { MCM_A_ID, MCM_A_UUID, MCM_B_ID, MCM_B_UUID } from '../fixtures/condo-admin-user.fixture';
import { seedRegistry } from '../fixtures/condo-admin-registry.fixture';

/**
 * A edição do cadastro legado contra **MSSQL real**, com as regras do Salvar
 * do MCMManut.
 *
 * O que só o banco prova: que o `UPDATE` montado com as colunas do corpo roda
 * em cada tabela, que a descrição chega às unidades lógicas, que o endereço
 * chega ao owner e aos moradores, que as chaves que faltavam são criadas, e
 * que a configuração vai para a fila na mesma transação — e só quando o
 * modulocker tem IP.
 */

jest.setTimeout(600_000);

describe('Cadastro do legado: edição (integração · MSSQL)', () => {

    let harness: Ews027Harness;
    let commands: RegistryCommandService;
    let query: RegistryQueryService;

    const tasks = async (idMcm: number) => Number((await harness.dataSource.query(`
        SELECT COUNT(*) total FROM MLTASKTRAY WHERE IDMCM = @0 AND TPTASK = 2
    `, [idMcm]))[0].total);

    beforeAll(async () => {

        harness = await bootstrapEws027Harness();
        await seedRegistry(harness.dataSource);

        commands = new RegistryCommandService(harness.dataSource, new ModulockerDispatchStatusService(harness.dataSource));
        query = new RegistryQueryService(harness.dataSource);
    }, 600_000);

    afterAll(async () => {
        if (harness) await harness.stop();
    });

    it('a ficha grava só o que veio, e a descrição sem acento chega às unidades com a da instalação', async () => {

        const antes = await tasks(MCM_A_ID);

        await commands.updateModulocker(MCM_A_UUID, {
            description: 'Recepção Norte',
            cahtaValidityMinutes: 2880,
            blockHandicap: true,
            notes: 'troca de portaria',
            protobufferId: 1,
        });

        const ficha: any = await query.find(MCM_A_UUID);

        expect(ficha).toEqual(expect.objectContaining({
            description: 'RECEPCAO NORTE',
            cahtaValidityMinutes: 2880,
            blockHandicap: true,
            notes: 'troca de portaria',
            ip: '10.0.0.1',
            protobuffer: { id: 1, name: 'PROTOBUFFER' },
        }));
        expect(ficha.modules.map((module) => module.logicalUnit.description))
            .toEqual(['CONDOMINIO A : RECEPCAO NORTE', 'CONDOMINIO A : RECEPCAO NORTE']);
        expect(ficha.userGroup).toEqual({
            legacyId: 6100,
            name: 'GRUPO A',
            backoffice: { legacyId: 7301, name: 'PORTARIA A' },
        });

        const validade = await harness.dataSource.query(`
            SELECT VALOR FROM MLMCMPARAMETER WHERE IDMCM = @0 AND CHAVE = 'VALIDITY ADD USER TOKEN'
        `, [MCM_A_ID]);
        expect(validade).toEqual([]);

        expect(await tasks(MCM_A_ID)).toBe(antes + 1);
    });

    it('site e número de série de outro são conflito, e nada é gravado', async () => {

        await expect(commands.updateModulocker(MCM_A_UUID, { site: 'SITE-B' })).rejects.toBeInstanceOf(RegistryConflictError);
        await expect(commands.updateModulocker(MCM_A_UUID, { serialNumber: 'MCM-ADM-B' })).rejects.toBeInstanceOf(RegistryConflictError);
        await expect(commands.updateModulocker(MCM_A_UUID, { statusId: 9 })).rejects.toBeInstanceOf(RegistryRefusedError);
        await expect(commands.updateModulocker(MCM_A_UUID, { ip: '999.1.1.1' })).rejects.toBeInstanceOf(RegistryRefusedError);

        const ficha: any = await query.find(MCM_A_UUID);
        expect(ficha.condo.site).toBe('SITE-A');
        expect(ficha.serialNumber).toBe('MCM-ADM-A');
    });

    it('o condomínio integrado liga o BLOCK WHATSAPP, menos os integradores 9 e 11', async () => {

        const bloqueio = async () => (await harness.dataSource.query(`
            SELECT VALOR FROM MLMCMPARAMETER WHERE IDMCM = @0 AND CHAVE = 'BLOCK WHATSAPP'
        `, [MCM_A_ID]))[0].VALOR;

        await commands.updateDeliverySettings(MCM_A_UUID, { viewQrCode: true });
        expect(await bloqueio()).toBe('1');

        await harness.dataSource.query(`
            SET IDENTITY_INSERT MLINTEGRADOR ON;
            IF NOT EXISTS ( SELECT 1 FROM MLINTEGRADOR WHERE IDINTEGRADOR = 1 )
                INSERT INTO MLINTEGRADOR ( IDINTEGRADOR, NMINTEGRADOR ) VALUES ( 1, 'INTEGRADO' );
            IF NOT EXISTS ( SELECT 1 FROM MLINTEGRADOR WHERE IDINTEGRADOR = 9 )
                INSERT INTO MLINTEGRADOR ( IDINTEGRADOR, NMINTEGRADOR ) VALUES ( 9, 'LIBERADO' );
            SET IDENTITY_INSERT MLINTEGRADOR OFF;
        `);
        await commands.updateModulocker(MCM_A_UUID, { integratorId: 9 });
        expect(await bloqueio()).toBe('0');

        await commands.updateModulocker(MCM_A_UUID, { integratorId: 1 });
        expect(await bloqueio()).toBe('1');
    });

    it('a descrição da instalação vira a razão social do owner, e o CNPJ vazio vira o padrão', async () => {

        await harness.dataSource.query(`UPDATE MLOWNER SET CNPJ = NULL WHERE IDOWNER = 62`);

        await commands.updateModulocker(MCM_B_UUID, { condoDescription: 'Condomínio B Novo' });

        const ficha: any = await query.find(MCM_B_UUID);
        expect(ficha.condo.description).toBe('CONDOMÍNIO B NOVO');
        expect(ficha.owner).toEqual(expect.objectContaining({ razaoSocial: 'CONDOMÍNIO B NOVO', cnpj: '99999999999999' }));
    });

    it('o owner grava a razão social em maiúsculas e só os dígitos do CNPJ', async () => {

        await commands.updateOwner(MCM_A_UUID, { razaoSocial: 'condominio a reformado', cnpj: '11.111.111/0001-99' });

        const ficha: any = await query.find(MCM_A_UUID);
        expect(ficha.owner).toEqual(expect.objectContaining({ razaoSocial: 'CONDOMINIO A REFORMADO', cnpj: '11111111000199' }));
    });

    it('o endereço do modulocker sem endereço é criado, e exige a cidade', async () => {

        await expect(commands.updateAddress(MCM_B_UUID, { street: 'RUA NOVA' })).rejects.toBeInstanceOf(RegistryRefusedError);

        await commands.updateAddress(MCM_B_UUID, {
            street: 'RUA NOVA', number: '10', district: 'CENTRO', zipCode: '01001-000', cityId: 7101,
        });

        const ficha: any = await query.find(MCM_B_UUID);
        expect(ficha.address).toEqual(expect.objectContaining({
            street: 'RUA NOVA', number: '10', zipCode: '01001000', city: { id: 7101, name: 'SAO PAULO', uf: 'SP' },
        }));

        // Sem IP, o modulocker B não recebe tarefa de configuração.
        expect(await tasks(MCM_B_ID)).toBe(0);
    });

    it('o endereço do modulocker vai para o owner e para os moradores', async () => {

        await commands.updateAddress(MCM_A_UUID, { street: 'AVENIDA CENTRAL', number: '500', cityId: 7101 });

        const enderecos = await harness.dataSource.query(`
            SELECT 'owner' quem, E.LOGRADOURO, E.NUMERO, E.IDCIDADE FROM MLOWNER O JOIN MLENDERECO E ON E.IDENDERECO = O.IDENDERECO
            WHERE O.IDOWNER = 61
            UNION ALL
            SELECT 'morador', E.LOGRADOURO, E.NUMERO, E.IDCIDADE FROM MLENDERECO E WHERE E.IDENDERECO = 6101
            UNION ALL
            SELECT 'outro', E.LOGRADOURO, E.NUMERO, E.IDCIDADE FROM MLENDERECO E WHERE E.IDENDERECO = 6201
        `);

        expect(enderecos).toEqual([
            { quem: 'owner', LOGRADOURO: 'AVENIDA CENTRAL', NUMERO: '500', IDCIDADE: 7101 },
            { quem: 'morador', LOGRADOURO: 'AVENIDA CENTRAL', NUMERO: '500', IDCIDADE: 7101 },
            // O morador do modulocker B ficou com o endereço que o B ganhou no teste anterior.
            { quem: 'outro', LOGRADOURO: 'RUA NOVA', NUMERO: '10', IDCIDADE: 7101 },
        ]);
    });

    it('tipos de complemento: inclui no fim, troca mantendo a ordem e reordena', async () => {

        await harness.dataSource.query(`
            SET IDENTITY_INSERT MLTIPOCOMPLEMENTO ON;
            INSERT INTO MLTIPOCOMPLEMENTO ( IDTIPOCOMPLEMENTO, DSCOMPLEMENTO ) VALUES ( 7108, 'Torre' ), ( 7101, 'Bloco' );
            SET IDENTITY_INSERT MLTIPOCOMPLEMENTO OFF;
        `);

        const tipos = async () => ((await query.find(MCM_A_UUID)) as any).complementTypes.map((type) => [type.name, type.order]);

        await commands.addComplementType(MCM_A_UUID, 7108);
        expect(await tipos()).toEqual([['Apto', 1], ['Torre', 2]]);

        await expect(commands.addComplementType(MCM_A_UUID, 7108)).rejects.toBeInstanceOf(RegistryConflictError);

        await commands.replaceComplementType(MCM_A_UUID, 7108, 7101);
        expect(await tipos()).toEqual([['Apto', 1], ['Bloco', 2]]);

        const ids = ((await query.find(MCM_A_UUID)) as any).complementTypes.map((type) => type.id);
        await commands.reorderComplementTypes(MCM_A_UUID, [...ids].reverse());
        expect(await tipos()).toEqual([['Bloco', 1], ['Apto', 2]]);

        await expect(commands.reorderComplementTypes(MCM_A_UUID, [ids[0]])).rejects.toBeInstanceOf(RegistryRefusedError);

        await commands.addComplementType(MCM_A_UUID, 7108);
        await commands.deleteComplementType(MCM_A_UUID, 7101);
        expect(await tipos()).toEqual([['Apto', 1], ['Torre', 2]]);

        await expect(commands.deleteComplementType(MCM_A_UUID, 7101)).rejects.toBeInstanceOf(RegistryModulockerNotFoundError);
    });

    it('os combos de entrega gravam, e a chave que faltava é criada', async () => {

        await commands.updateDeliverySettings(MCM_B_UUID, { deliverer: 2, sirenMode: 1, viewQrCode: false });

        const ficha: any = await query.find(MCM_B_UUID);
        expect(ficha.deliverySettings).toEqual({
            deliverer: { value: 2, name: 'IFOOD E NORMAIS' },
            sirenMode: { value: 1, name: 'CONTINUO' },
            regularDeliveryMode: null,
            viewQrCode: false,
        });

        await expect(commands.updateDeliverySettings(MCM_B_UUID, { sirenMode: 7 })).rejects.toBeInstanceOf(RegistryRefusedError);
    });

    it('as portas trocam de parâmetro pelas flags ou pelo id, e a controladora é recusada', async () => {

        await commands.updateBoxes(MCM_A_UUID, [{ tag: 1, handicap: false, thermal: true }, { tag: 2, parameterId: 8 }]);

        const portas = ((await query.find(MCM_A_UUID)) as any).modules.flatMap((module) => module.boxes);
        expect(portas.find((box) => box.tag === 1)).toEqual(expect.objectContaining({ thermal: true, handicap: false }));
        expect(portas.find((box) => box.tag === 2)).toEqual(expect.objectContaining({ handicap: true, thermal: false }));

        await expect(commands.updateBoxes(MCM_A_UUID, [{ tag: 255, thermal: true }])).rejects.toBeInstanceOf(RegistryRefusedError);
        await expect(commands.updateBoxes(MCM_A_UUID, [{ tag: 99, thermal: true }])).rejects.toBeInstanceOf(RegistryModulockerNotFoundError);
    });

    it('o armário muda descrição e endereço do bridge, e só o do próprio modulocker', async () => {

        await commands.updateModule(MCM_A_UUID, 6101, { description: 'direita', bridgeAddr: 3 });

        const armario = ((await query.find(MCM_A_UUID)) as any).modules.find((module) => module.legacyId === 6101);
        expect(armario).toEqual(expect.objectContaining({ description: 'DIREITA', bridgeAddr: 3 }));

        await expect(commands.updateModule(MCM_B_UUID, 6101, { bridgeAddr: 1 })).rejects.toBeInstanceOf(RegistryModulockerNotFoundError);
    });

    it('os parâmetros só mudam de valor, e a chave tem de existir', async () => {

        await commands.updateParameter(MCM_A_UUID, 'operational', 'SIRENMODE', '0');
        await commands.updateParameter(MCM_A_UUID, 'mcm', 'VIEW QRCODE', '0');

        expect(await commands.listParameters(MCM_A_UUID, 'operational')).toContainEqual({ key: 'SIRENMODE', value: '0' });
        expect(await commands.listParameters(MCM_A_UUID, 'mcm')).toContainEqual({ key: 'VIEW QRCODE', value: '0' });

        await expect(commands.updateParameter(MCM_A_UUID, 'operational', 'NAOEXISTE', '1'))
            .rejects.toBeInstanceOf(RegistryModulockerNotFoundError);
    });
});
