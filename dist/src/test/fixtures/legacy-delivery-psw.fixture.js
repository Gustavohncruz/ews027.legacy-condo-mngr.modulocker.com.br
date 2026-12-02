"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PSW_CORROMPIDA = exports.TRANSACAO_PSW_CORROMPIDA = exports.TRANSACAO_SEM_PSW = exports.TRANSACAO_COM_PSW_FINALIZADA = exports.TRANSACAO_COM_PSW = exports.PSW_CLARA_B = exports.PSW_CIFRADA_B = exports.PSW_CLARA_A = exports.PSW_CIFRADA_A = exports.RESIDENT_PSW_ID = exports.MCM_PSW = exports.CONDO_PSW_ID = exports.CONDO_PSW_UUID = void 0;
exports.seedDeliveryPsw = seedDeliveryPsw;
const ews027_mssql_harness_1 = require("./ews027-mssql-harness");
exports.CONDO_PSW_UUID = '55555555-5555-4555-8555-555555555555';
exports.CONDO_PSW_ID = 501;
exports.MCM_PSW = 'MCM-PSW-01';
exports.RESIDENT_PSW_ID = 5001;
exports.PSW_CIFRADA_A = 'sDa5TX5b7Npa9BatOEhRaw==';
exports.PSW_CLARA_A = '424242';
exports.PSW_CIFRADA_B = 'ydvgeG7WxFABBa4CbuoFdg==';
exports.PSW_CLARA_B = '135791';
exports.TRANSACAO_COM_PSW = 900001;
exports.TRANSACAO_COM_PSW_FINALIZADA = 900002;
exports.TRANSACAO_SEM_PSW = 900003;
exports.TRANSACAO_PSW_CORROMPIDA = 900004;
exports.PSW_CORROMPIDA = 'nao-e-base64-valido!!';
async function seedDeliveryPsw(dataSource) {
    await (0, ews027_mssql_harness_1.seed)(dataSource, async (insert) => {
        await insert('MLSTTRANSACAO', { IDSTTRANSACAO: 0, NOME: 'AGUARDANDO_RETIRADA' });
        await insert('MLSTTRANSACAO', { IDSTTRANSACAO: 5, NOME: 'FINALIZADA' });
        await insert('MLTAMANHOBOX', { IDTAMANHOBOX: 1, DESCRICAO: 'G', ALTURA: 45, LARGURA: 45, PROFUNDIDADE: 45, IDMLTIPOBOX: 1 });
        await insert('MLTEMPLATEBOX', { IDTEMPLATEBOX: 1, DSTEMPLATEBOX: 'MOD1-116', SKUTEMPLATEBOX: '123A' });
        await insert('MLOPERACAO', { IDMLOPERACAO: 1, DSOPERACAO: 'ENTREGA CONDOMINIO' });
        await insert('MLSTMODELONEGOCIO', { IDSTMODELONEGOCIO: 0, NOME: 'ATIVO' });
        await insert('MLMODELONEGOCIO', { IDMODELONEGOCIO: 1, IDMLOPERACAO: 1, DSMODELONEGOCIO: 'CONDOMINIO', BOXEXCLUSIVO: 1, STMODELONEGOCIO: 0 });
        await insert('MLENDERECO', { IDENDERECO: 500, LOGRADOURO: 'RUA DA SENHA LEGADA', NUMERO: '22', BAIRRO: 'CENTRO', CEP: '01001000' });
        await insert('MLINSTALL', {
            IDINSTALL: exports.CONDO_PSW_ID, IDSITE: 'SITE-PSW', UUIDINSTALL: exports.CONDO_PSW_UUID,
            DSINSTALL: 'CONDOMINIO SENHA LEGADA', IDINTEGRADOR: 1, IDOWNER: null,
        });
        await insert('MLMCM', {
            IDMCM: 501, SNMCM: exports.MCM_PSW, DSMCM: 'RECEPCAO', STMCM: 1,
            IDINSTALL: exports.CONDO_PSW_ID, IDENDERECO: 500,
            UUIDMCM: 'DDDDDDD5-0000-4000-8000-000000000501',
            DHATIVACAO: new Date('2024-01-10T12:00:00Z'),
            CAHTAVALIDITYMIN: 1440, APROVACAOAUTOMATICA: 1, FLBLOCKCADEIRANTE: 0, ENABLEOFFLINEPICKUP: 1,
            ISBROKER_MODULOCKER: 1, TECNOLOGIACOMUNICACAO: 2, VERSAOTABLET: '5.1.0', ETIQUETAMCM: 'ETQ-PSW-01',
            MANAGEMENTNODEJS: 0, ISUPGRADED: 0,
        });
        await insert('MLMODULE', { IDMODULE: 501, IDMCM: 501, NRORDER: 1, DSMODULE: 'MODULO PSW', SNMODULE: 'MOD-PSW-01', IDTEMPLATEBOX: 1, STMLMODULE: 1 });
        await insert('MLUNIDADELOGICA', {
            IDUNIDADELOGICA: 501, IDMODULE: 501, IDMODELONEGOCIO: 1, DSUNIDADE: 'RECEPCAO',
            STUNIDADELOGICA: 0, UUIDUNIDADELOGICA: 'EEEEEEE5-0000-4000-8000-000000000501',
            DHATIVACAO: new Date('2024-01-10T12:00:00Z'),
        });
        await insert('MLBOX', {
            IDBOX: 501, IDUNIDADELOGICA: 501, NUMERO: 1, TAG: 12,
            IDTAMANHOBOX: 1, IDPARAMETRO: 1,
            LINHA: 1, COLUNA: 1, SITUACAO: 0, CHANNEL: 0, DRIVERBOX: 1,
        });
        await insert('MLUSUARIO', {
            IDUSUARIO: exports.RESIDENT_PSW_ID, NMUSUARIO: 'MORADOR PSW', TELEFONE: '11999995001',
            UUIDUSUARIO: 'CCCCCCC5-0000-4000-8000-000000005001', GUID: 'guid-5001', TOKEN: 'fcm-5001',
            APPVERSION: '2.4.0', SYSTEMOP: 'android', FLCADEIRANTE: 0, FLRECEIVEINCOMMONBOXES: 1,
        });
        const transacoes = [
            { id: exports.TRANSACAO_COM_PSW, uuid: '99999991-0000-4000-8000-000000000001', status: 0, psw: exports.PSW_CIFRADA_A },
            { id: exports.TRANSACAO_COM_PSW_FINALIZADA, uuid: '99999992-0000-4000-8000-000000000002', status: 5, psw: exports.PSW_CIFRADA_B },
            { id: exports.TRANSACAO_SEM_PSW, uuid: '99999993-0000-4000-8000-000000000003', status: 0, psw: null },
            { id: exports.TRANSACAO_PSW_CORROMPIDA, uuid: '99999994-0000-4000-8000-000000000004', status: 0, psw: exports.PSW_CORROMPIDA },
        ];
        let idLocacao = 501;
        for (const transacao of transacoes) {
            await insert('MLTRANSACAO', {
                IDTRANSACAO: transacao.id, IDUSUARIODEST: exports.RESIDENT_PSW_ID,
                UUIDTRANSACAO: transacao.uuid,
                DHTRANSACAO: new Date('2026-08-05T14:00:00Z'), DHVALIDITY: new Date('2026-08-07T14:00:00Z'),
                STTRANSACAO: transacao.status, DTSTTRANSACAO: new Date('2026-08-06T18:30:00Z'),
                ENTREGADOR: null, DELIVERYMODE: null, OBS: null,
                PSW: transacao.psw,
            });
            await insert('MLLOCACAO', {
                IDLOCACAO: idLocacao++, IDTRANSACAO: transacao.id, IDMCM: 501, IDBOX: 501,
                DHINICIO: new Date('2026-08-05T14:00:00Z'),
            });
        }
    });
}
//# sourceMappingURL=legacy-delivery-psw.fixture.js.map