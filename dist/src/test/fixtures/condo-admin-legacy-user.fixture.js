"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FABIO_PHONE = exports.FABIO_ID = exports.DIEGO_PHONE = exports.DIEGO_ID = exports.CARLA_PHONE = exports.CARLA_ID = exports.TIPO_BLOCO = exports.TIPO_TORRE = exports.MCM_C2_ID = exports.MCM_C1_ID = exports.CONDO_C_UUID = exports.CONDO_C_ID = void 0;
exports.seedCondoAdminLegacyUsers = seedCondoAdminLegacyUsers;
const ews027_mssql_harness_1 = require("./ews027-mssql-harness");
const condo_admin_user_fixture_1 = require("./condo-admin-user.fixture");
exports.CONDO_C_ID = 63;
exports.CONDO_C_UUID = '63636363-0000-4000-8000-000000000003';
exports.MCM_C1_ID = 603;
exports.MCM_C2_ID = 604;
exports.TIPO_TORRE = 63;
exports.TIPO_BLOCO = 64;
exports.CARLA_ID = 6301;
exports.CARLA_PHONE = '5511900006301';
exports.DIEGO_ID = 6302;
exports.DIEGO_PHONE = '5511900006302';
exports.FABIO_ID = 6303;
exports.FABIO_PHONE = '5511900006303';
async function seedCondoAdminLegacyUsers(dataSource) {
    await (0, condo_admin_user_fixture_1.seedCondoAdminUsers)(dataSource);
    await dataSource.query(`
        IF COL_LENGTH('MLMCM_COMPLEMENTOPADRAO', 'ORDEM') IS NULL ALTER TABLE MLMCM_COMPLEMENTOPADRAO ADD ORDEM INT NULL
    `);
    await (0, ews027_mssql_harness_1.seed)(dataSource, async (insert) => {
        await insert('MLENDERECO', { IDENDERECO: 6300, LOGRADOURO: 'RUA C', NUMERO: '30', BAIRRO: 'CENTRO', CEP: '01001000' });
        await insert('MLENDERECO', { IDENDERECO: 6310, LOGRADOURO: 'RUA C', NUMERO: '30', BAIRRO: 'CENTRO', CEP: '01001000' });
        await insert('MLOWNER', { IDOWNER: 63, RAZAOSOCIAL: 'CONDOMINIO C', CNPJ: '33333333000133' });
        await insert('MLINSTALL', { IDINSTALL: exports.CONDO_C_ID, IDSITE: 'SITE-C', UUIDINSTALL: exports.CONDO_C_UUID, DSINSTALL: 'CONDOMINIO C', IDINTEGRADOR: 1, IDOWNER: 63 });
        await insert('MLMCM', {
            IDMCM: exports.MCM_C1_ID, SNMCM: 'MCM-ADM-C1', DSMCM: 'PORTARIA C1', STMCM: 0, IDINSTALL: exports.CONDO_C_ID, IDENDERECO: 6300,
            UUIDMCM: '73737373-0000-4000-8000-000000000603', APROVACAOAUTOMATICA: 1,
        });
        await insert('MLMCM', {
            IDMCM: exports.MCM_C2_ID, SNMCM: 'MCM-ADM-C2', DSMCM: 'PORTARIA C2', STMCM: 0, IDINSTALL: exports.CONDO_C_ID, IDENDERECO: 6310,
            UUIDMCM: '74747474-0000-4000-8000-000000000604', APROVACAOAUTOMATICA: 1,
        });
        for (const [id, idMcm] of [[6300, exports.MCM_C1_ID], [6310, exports.MCM_C2_ID]]) {
            await insert('MLMODULE', { IDMODULE: id, IDMCM: idMcm });
            await insert('MLUNIDADELOGICA', { IDUNIDADELOGICA: id, IDMODULE: id });
            await insert('MLGRUPOUSUARIO', { IDGRUPOUSUARIO: id, IDOWNER: 63, DSGRUPOUSUARIO: `GRUPO ${id}`, IDUNIDADELOGICA: id });
        }
        await insert('MLTIPOCOMPLEMENTO', { IDTIPOCOMPLEMENTO: exports.TIPO_TORRE, DSCOMPLEMENTO: 'Torre' });
        await insert('MLTIPOCOMPLEMENTO', { IDTIPOCOMPLEMENTO: exports.TIPO_BLOCO, DSCOMPLEMENTO: 'Bloco' });
        await insert('MLMCM_MLTIPOCOMPLEMENTO', { IDTIPOCOMPLEMENTO: exports.TIPO_BLOCO, IDMCM: exports.MCM_C1_ID, ORDEM: 3 });
        await insert('MLMCM_MLTIPOCOMPLEMENTO', { IDTIPOCOMPLEMENTO: condo_admin_user_fixture_1.TIPO_APTO, IDMCM: exports.MCM_C1_ID, ORDEM: 2 });
        await insert('MLMCM_MLTIPOCOMPLEMENTO', { IDTIPOCOMPLEMENTO: exports.TIPO_TORRE, IDMCM: exports.MCM_C2_ID, ORDEM: 1 });
        await insert('MLMCM_MLTIPOCOMPLEMENTO', { IDTIPOCOMPLEMENTO: condo_admin_user_fixture_1.TIPO_APTO, IDMCM: exports.MCM_C2_ID, ORDEM: 2 });
        for (const idEndereco of [6300, 6310]) {
            await insert('MLMCM_COMPLEMENTOPADRAO', { IDENDERECO: idEndereco, IDTIPOCOMPLEMENTO: exports.TIPO_TORRE, VLCOMPLEMENTO: 'SUL', SOMENTENUMERO: 0, ORDEM: 1 });
            await insert('MLMCM_COMPLEMENTOPADRAO', { IDENDERECO: idEndereco, IDTIPOCOMPLEMENTO: exports.TIPO_TORRE, VLCOMPLEMENTO: 'NORTE', SOMENTENUMERO: 0, ORDEM: 1 });
            await insert('MLMCM_COMPLEMENTOPADRAO', { IDENDERECO: idEndereco, IDTIPOCOMPLEMENTO: condo_admin_user_fixture_1.TIPO_APTO, VLCOMPLEMENTO: '', SOMENTENUMERO: 1, ORDEM: 2 });
            await insert('MLMCM_COMPLEMENTOPADRAO', { IDENDERECO: idEndereco, IDTIPOCOMPLEMENTO: exports.TIPO_BLOCO, VLCOMPLEMENTO: 'A', SOMENTENUMERO: 0, ORDEM: 3 });
            await insert('MLMCM_COMPLEMENTOPADRAO', { IDENDERECO: idEndereco, IDTIPOCOMPLEMENTO: exports.TIPO_BLOCO, VLCOMPLEMENTO: 'B', SOMENTENUMERO: 0, ORDEM: 3 });
        }
        const resident = async (idUsuario, name, phone, links, torre, apto) => {
            await insert('MLUSUARIO', { IDUSUARIO: idUsuario, NMUSUARIO: name, TELEFONE: phone, STUSUARIO: 0 });
            for (const link of links) {
                await insert('MLGRUPOUSUARIO_MLUSUARIO', { IDGRUPOUSUARIO: link.group, IDUSUARIO: idUsuario, FLUSERADM: 0, STUSUARIO: link.state });
                await insert('MLENDERECO', { IDENDERECO: link.idEndereco, LOGRADOURO: 'RUA C', NUMERO: '30', BAIRRO: 'CENTRO', CEP: '01001000' });
                await insert('MLUSUARIO_MLENDERECO', { IDENDERECO: link.idEndereco, IDUSUARIO: idUsuario, IDMCM: link.idMcm });
                await insert('MLCOMPLEMENTO', { IDENDERECO: link.idEndereco, IDTIPOCOMPLEMENTO: exports.TIPO_TORRE, VLCOMPLEMENTO: torre });
                await insert('MLCOMPLEMENTO', { IDENDERECO: link.idEndereco, IDTIPOCOMPLEMENTO: condo_admin_user_fixture_1.TIPO_APTO, VLCOMPLEMENTO: apto });
            }
        };
        await resident(exports.CARLA_ID, 'CARLA DIAS', exports.CARLA_PHONE, [
            { group: 6300, idMcm: exports.MCM_C1_ID, idEndereco: 6321, state: 0 },
            { group: 6310, idMcm: exports.MCM_C2_ID, idEndereco: 6322, state: 0 },
        ], 'NORTE', '10');
        await resident(exports.DIEGO_ID, 'DIEGO REIS', exports.DIEGO_PHONE, [
            { group: 6300, idMcm: exports.MCM_C1_ID, idEndereco: 6331, state: 2 },
        ], 'SUL', '20');
        await resident(exports.FABIO_ID, 'FABIO NUNES', exports.FABIO_PHONE, [
            { group: 6300, idMcm: exports.MCM_C1_ID, idEndereco: 6341, state: 0 },
        ], 'FIJI', '30');
    });
}
//# sourceMappingURL=condo-admin-legacy-user.fixture.js.map