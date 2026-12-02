"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ENTREGA_VIZINHA = exports.ENTREGA_A_FECHADA = exports.ENTREGA_B = exports.ENTREGA_A_COM_CREDENCIAL = exports.SENHA_DA_TRANSACAO_A = exports.GUID_MORADOR_B = exports.GUID_MORADOR_A = exports.MORADOR_B = exports.MORADOR_A = exports.MCM_VIZINHO_ID = exports.MCM_CREDENCIAL_ID = exports.INSTALL_VIZINHO_ID = exports.INSTALL_CREDENCIAL_ID = exports.SITE_VIZINHO = exports.SITE_CREDENCIAL = void 0;
exports.seedSiteDeliveries = seedSiteDeliveries;
const ews027_mssql_harness_1 = require("./ews027-mssql-harness");
const pickup_password_1 = require("../../common/services/delphi/crypto/pickup-password");
exports.SITE_CREDENCIAL = 'SITE-CRED';
exports.SITE_VIZINHO = 'SITE-VIZ';
exports.INSTALL_CREDENCIAL_ID = 8_100;
exports.INSTALL_VIZINHO_ID = 8_101;
exports.MCM_CREDENCIAL_ID = 8_200;
exports.MCM_VIZINHO_ID = 8_201;
exports.MORADOR_A = 8_301;
exports.MORADOR_B = 8_302;
exports.GUID_MORADOR_A = 'a'.repeat(64);
exports.GUID_MORADOR_B = 'b'.repeat(64);
exports.SENHA_DA_TRANSACAO_A = '314159';
exports.ENTREGA_A_COM_CREDENCIAL = 8_401;
exports.ENTREGA_B = 8_402;
exports.ENTREGA_A_FECHADA = 8_403;
exports.ENTREGA_VIZINHA = 8_404;
async function seedSiteDeliveries(dataSource) {
    await (0, ews027_mssql_harness_1.seed)(dataSource, async (insert) => {
        await insert('MLUF', { IDUF: 80, UF: 'RJ', DSUF: 'RIO DE JANEIRO' });
        await insert('MLCIDADE', {
            IDCIDADE: 80, DSCIDADE: 'RIO DE JANEIRO', CODCIDADE: '3304557',
            IDFUSOHORARIO: 1, IDUF: 80,
        });
        await insert('MLTAMANHOBOX', {
            IDTAMANHOBOX: 80, DESCRICAO: 'PEQUENA', ALTURA: 15, LARGURA: 45,
            PROFUNDIDADE: 45, IDMLTIPOBOX: 1,
        });
        await insert('MLTAMANHOBOX', {
            IDTAMANHOBOX: 81, DESCRICAO: 'GRANDE', ALTURA: 45, LARGURA: 45,
            PROFUNDIDADE: 45, IDMLTIPOBOX: 1,
        });
        await insert('MLTIPOCOMPLEMENTO', {
            IDTIPOCOMPLEMENTO: 80, DSCOMPLEMENTO: 'bloco',
            UUIDTIPOCOMPLEMENTO: '80000001-0000-4000-8000-000000000001',
        });
        await insert('MLTIPOCOMPLEMENTO', {
            IDTIPOCOMPLEMENTO: 81, DSCOMPLEMENTO: 'apto',
            UUIDTIPOCOMPLEMENTO: '80000002-0000-4000-8000-000000000002',
        });
        for (const [id, nome] of [[0, 'ABERTA'], [4, 'AGUARDANDO'], [5, 'FINALIZADA']])
            await insert('MLSTTRANSACAO', { IDSTTRANSACAO: id, NOME: nome });
        await insert('MLENDERECO', {
            IDENDERECO: 8_500, LOGRADOURO: 'RUA DO CREDENCIAL', NUMERO: '10',
            BAIRRO: 'CENTRO', CEP: '20000000', IDCIDADE: 80,
        });
        await insert('MLENDERECO', {
            IDENDERECO: 8_501, LOGRADOURO: 'RUA DO VIZINHO', NUMERO: '20',
            BAIRRO: 'CENTRO', CEP: '20000001', IDCIDADE: 80,
        });
        await insert('MLINSTALL', {
            IDINSTALL: exports.INSTALL_CREDENCIAL_ID, IDSITE: exports.SITE_CREDENCIAL,
            UUIDINSTALL: '80000010-0000-4000-8000-000000000010',
            DSINSTALL: 'CONDOMINIO CREDENCIAL', IDINTEGRADOR: 1,
        });
        await insert('MLINSTALL', {
            IDINSTALL: exports.INSTALL_VIZINHO_ID, IDSITE: exports.SITE_VIZINHO,
            UUIDINSTALL: '80000011-0000-4000-8000-000000000011',
            DSINSTALL: 'CONDOMINIO VIZINHO', IDINTEGRADOR: 1,
        });
        await insert('MLMCM', {
            IDMCM: exports.MCM_CREDENCIAL_ID, SNMCM: 'MCM-CRED-01', DSMCM: 'PORTARIA',
            STMCM: 1, IDINSTALL: exports.INSTALL_CREDENCIAL_ID, IDENDERECO: 8_500,
            UUIDMCM: '80000020-0000-4000-8000-000000000020', CAHTAVALIDITYMIN: 120,
        });
        await insert('MLMCM', {
            IDMCM: exports.MCM_VIZINHO_ID, SNMCM: 'MCM-VIZ-01', DSMCM: 'RECEPCAO',
            STMCM: 1, IDINSTALL: exports.INSTALL_VIZINHO_ID, IDENDERECO: 8_501,
            UUIDMCM: '80000021-0000-4000-8000-000000000021', CAHTAVALIDITYMIN: 120,
        });
        await insert('MLMODULE', {
            IDMODULE: 8_600, IDMCM: exports.MCM_CREDENCIAL_ID, NRORDER: 1,
            DSMODULE: 'MODULO CRED', SNMODULE: 'MOD-CRED', STMLMODULE: 1,
        });
        await insert('MLMODULE', {
            IDMODULE: 8_601, IDMCM: exports.MCM_VIZINHO_ID, NRORDER: 1,
            DSMODULE: 'MODULO VIZ', SNMODULE: 'MOD-VIZ', STMLMODULE: 1,
        });
        await insert('MLUNIDADELOGICA', {
            IDUNIDADELOGICA: 8_700, IDMODULE: 8_600, IDMODELONEGOCIO: 1,
            DSUNIDADE: 'PORTARIA', STUNIDADELOGICA: 0,
            UUIDUNIDADELOGICA: '80000030-0000-4000-8000-000000000030',
        });
        await insert('MLUNIDADELOGICA', {
            IDUNIDADELOGICA: 8_701, IDMODULE: 8_601, IDMODELONEGOCIO: 1,
            DSUNIDADE: 'RECEPCAO', STUNIDADELOGICA: 0,
            UUIDUNIDADELOGICA: '80000031-0000-4000-8000-000000000031',
        });
        await insert('MLBOX', {
            IDBOX: 8_800, IDUNIDADELOGICA: 8_700, NUMERO: 1, TAG: 11,
            IDTAMANHOBOX: 80, LINHA: 1, COLUNA: 1, SITUACAO: 0, CHANNEL: 0, DRIVERBOX: 1,
        });
        await insert('MLBOX', {
            IDBOX: 8_801, IDUNIDADELOGICA: 8_700, NUMERO: 2, TAG: 12,
            IDTAMANHOBOX: 81, LINHA: 2, COLUNA: 1, SITUACAO: 0, CHANNEL: 1, DRIVERBOX: 1,
        });
        await insert('MLBOX', {
            IDBOX: 8_802, IDUNIDADELOGICA: 8_701, NUMERO: 1, TAG: 21,
            IDTAMANHOBOX: 80, LINHA: 1, COLUNA: 1, SITUACAO: 0, CHANNEL: 0, DRIVERBOX: 1,
        });
        await insert('MLUSUARIO', {
            IDUSUARIO: exports.MORADOR_A, NMUSUARIO: 'MORADOR A', TELEFONE: '21999990001',
            UUIDUSUARIO: '80000040-0000-4000-8000-000000000040', GUID: exports.GUID_MORADOR_A,
            APPVERSION: '2.4.0', SYSTEMOP: 'android',
        });
        await insert('MLUSUARIO', {
            IDUSUARIO: exports.MORADOR_B, NMUSUARIO: 'MORADOR B', TELEFONE: '21999990002',
            UUIDUSUARIO: '80000041-0000-4000-8000-000000000041', GUID: exports.GUID_MORADOR_B,
            APPVERSION: '2.1.0', SYSTEMOP: 'ios',
        });
        await insert('MLENDERECO', {
            IDENDERECO: 8_510, LOGRADOURO: 'RUA DO CREDENCIAL', NUMERO: '10',
            BAIRRO: 'CENTRO', CEP: '20000000', IDCIDADE: 80,
        });
        await insert('MLENDERECO', {
            IDENDERECO: 8_511, LOGRADOURO: 'RUA DO CREDENCIAL', NUMERO: '10',
            BAIRRO: 'CENTRO', CEP: '20000000', IDCIDADE: 80,
        });
        await insert('MLUSUARIO_MLENDERECO', {
            IDENDERECO: 8_510, IDUSUARIO: exports.MORADOR_A, IDMCM: exports.MCM_CREDENCIAL_ID,
            UUIDENDERECODUSUARIOMCM: '80000050-0000-4000-8000-000000000050',
        });
        await insert('MLUSUARIO_MLENDERECO', {
            IDENDERECO: 8_511, IDUSUARIO: exports.MORADOR_B, IDMCM: exports.MCM_CREDENCIAL_ID,
            UUIDENDERECODUSUARIOMCM: '80000051-0000-4000-8000-000000000051',
        });
        await insert('MLCOMPLEMENTO', {
            IDCOMPLEMENTO: 8_900, IDENDERECO: 8_510, IDTIPOCOMPLEMENTO: 81,
            VLCOMPLEMENTO: '302', ORDEM: 2,
            UUIDCOMPLEMENTO: '80000060-0000-4000-8000-000000000060',
        });
        await insert('MLCOMPLEMENTO', {
            IDCOMPLEMENTO: 8_901, IDENDERECO: 8_510, IDTIPOCOMPLEMENTO: 80,
            VLCOMPLEMENTO: 'B', ORDEM: 1,
            UUIDCOMPLEMENTO: '80000061-0000-4000-8000-000000000061',
        });
        await insert('MLCOMPLEMENTO', {
            IDCOMPLEMENTO: 8_902, IDENDERECO: 8_511, IDTIPOCOMPLEMENTO: 80,
            VLCOMPLEMENTO: 'C', ORDEM: 1,
            UUIDCOMPLEMENTO: '80000062-0000-4000-8000-000000000062',
        });
        await insert('MLCOMPLEMENTO', {
            IDCOMPLEMENTO: 8_903, IDENDERECO: 8_511, IDTIPOCOMPLEMENTO: 81,
            VLCOMPLEMENTO: '404', ORDEM: 2,
            UUIDCOMPLEMENTO: '80000063-0000-4000-8000-000000000063',
        });
        await insert('MLTRANSACAO', {
            IDTRANSACAO: exports.ENTREGA_A_COM_CREDENCIAL, IDUSUARIODEST: exports.MORADOR_A,
            UUIDTRANSACAO: '80000070-0000-4000-8000-000000000070',
            DHTRANSACAO: new Date('2026-08-24T10:00:00Z'),
            DHCOMM: new Date('2026-08-24T09:58:00Z'),
            DTSTTRANSACAO: new Date('2026-08-24T10:05:00Z'),
            STTRANSACAO: 0, PSW: (0, pickup_password_1.senhaComoOBancoGuarda)(exports.SENHA_DA_TRANSACAO_A),
        });
        await insert('MLTRANSACAO', {
            IDTRANSACAO: exports.ENTREGA_B, IDUSUARIODEST: exports.MORADOR_B,
            UUIDTRANSACAO: '80000071-0000-4000-8000-000000000071',
            DHTRANSACAO: new Date('2026-08-24T11:00:00Z'),
            DHCOMM: new Date('2026-08-24T10:58:00Z'),
            DTSTTRANSACAO: new Date('2026-08-24T11:05:00Z'),
            STTRANSACAO: 4, PSW: 'psw-da-transacao-b',
        });
        await insert('MLTRANSACAO', {
            IDTRANSACAO: exports.ENTREGA_A_FECHADA, IDUSUARIODEST: exports.MORADOR_A,
            UUIDTRANSACAO: '80000072-0000-4000-8000-000000000072',
            DHTRANSACAO: new Date('2026-08-20T10:00:00Z'),
            DHCOMM: new Date('2026-08-20T09:58:00Z'),
            DTSTTRANSACAO: new Date('2026-08-20T12:00:00Z'),
            STTRANSACAO: 5, PSW: 'psw-fechada',
        });
        await insert('MLTRANSACAO', {
            IDTRANSACAO: exports.ENTREGA_VIZINHA, IDUSUARIODEST: exports.MORADOR_A,
            UUIDTRANSACAO: '80000073-0000-4000-8000-000000000073',
            DHTRANSACAO: new Date('2026-08-24T12:00:00Z'),
            DHCOMM: new Date('2026-08-24T11:58:00Z'),
            DTSTTRANSACAO: new Date('2026-08-24T12:05:00Z'),
            STTRANSACAO: 0, PSW: 'psw-do-vizinho',
        });
        await insert('MLLOCACAO', {
            IDLOCACAO: 8_950, IDTRANSACAO: exports.ENTREGA_A_COM_CREDENCIAL,
            IDMCM: exports.MCM_CREDENCIAL_ID, IDBOX: 8_800,
            DHINICIO: new Date('2026-08-24T10:00:00Z'), QRCODE: 'qr-da-locacao-a',
        });
        await insert('MLLOCACAO', {
            IDLOCACAO: 8_951, IDTRANSACAO: exports.ENTREGA_B,
            IDMCM: exports.MCM_CREDENCIAL_ID, IDBOX: 8_801,
            DHINICIO: new Date('2026-08-24T11:00:00Z'), QRCODE: 'qr-da-locacao-b',
        });
        await insert('MLLOCACAO', {
            IDLOCACAO: 8_952, IDTRANSACAO: exports.ENTREGA_A_FECHADA,
            IDMCM: exports.MCM_CREDENCIAL_ID, IDBOX: 8_800,
            DHINICIO: new Date('2026-08-20T10:00:00Z'),
            DHFIM: new Date('2026-08-20T12:00:00Z'), QRCODE: 'qr-da-locacao-fechada',
        });
        await insert('MLLOCACAO', {
            IDLOCACAO: 8_953, IDTRANSACAO: exports.ENTREGA_VIZINHA,
            IDMCM: exports.MCM_VIZINHO_ID, IDBOX: 8_802,
            DHINICIO: new Date('2026-08-24T12:00:00Z'), QRCODE: 'qr-da-locacao-vizinha',
        });
        await insert('MLCREDENCIAL', {
            IDCREDENCIAL: 8_960, IDTRANSACAO: exports.ENTREGA_A_COM_CREDENCIAL,
            IDUSUARIO: exports.MORADOR_B, PSW: 'psw-da-credencial-1', QRCODE: 'qr-da-credencial-1',
        });
        await insert('MLCREDENCIAL', {
            IDCREDENCIAL: 8_961, IDTRANSACAO: exports.ENTREGA_A_COM_CREDENCIAL,
            IDUSUARIO: exports.MORADOR_A, PSW: 'psw-da-credencial-2', QRCODE: 'qr-da-credencial-2',
        });
    });
}
//# sourceMappingURL=legacy-site-delivery.fixture.js.map