"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TODOS_OS_ESTADOS = exports.transacaoNoEstado = exports.RESIDENT_ESTADOS_ID = exports.CONDO_ESTADOS_ID = void 0;
exports.seedResidentDeliveryStates = seedResidentDeliveryStates;
const ews027_mssql_harness_1 = require("./ews027-mssql-harness");
exports.CONDO_ESTADOS_ID = 601;
exports.RESIDENT_ESTADOS_ID = 6001;
const transacaoNoEstado = (estado) => 960_000 + estado;
exports.transacaoNoEstado = transacaoNoEstado;
exports.TODOS_OS_ESTADOS = Array.from({ length: 17 }, (_, estado) => estado);
async function seedResidentDeliveryStates(dataSource) {
    await (0, ews027_mssql_harness_1.seed)(dataSource, async (insert) => {
        await insert('MLTAMANHOBOX', { IDTAMANHOBOX: 61, DESCRICAO: 'G', ALTURA: 45, LARGURA: 45, PROFUNDIDADE: 45, IDMLTIPOBOX: 1 });
        await insert('MLTEMPLATEBOX', { IDTEMPLATEBOX: 61, DSTEMPLATEBOX: 'MOD1-116', SKUTEMPLATEBOX: '123A' });
        await insert('MLOPERACAO', { IDMLOPERACAO: 61, DSOPERACAO: 'ENTREGA CONDOMINIO' });
        await insert('MLSTMODELONEGOCIO', { IDSTMODELONEGOCIO: 61, NOME: 'ATIVO' });
        await insert('MLMODELONEGOCIO', { IDMODELONEGOCIO: 61, IDMLOPERACAO: 61, DSMODELONEGOCIO: 'CONDOMINIO', BOXEXCLUSIVO: 1, STMODELONEGOCIO: 61 });
        await insert('MLENDERECO', { IDENDERECO: 600, LOGRADOURO: 'RUA DOS ESTADOS', NUMERO: '17', BAIRRO: 'CENTRO', CEP: '01001000' });
        await insert('MLINSTALL', {
            IDINSTALL: exports.CONDO_ESTADOS_ID, IDSITE: 'SITE-ESTADOS', UUIDINSTALL: '66666666-6666-4666-8666-666666666666',
            DSINSTALL: 'CONDOMINIO DOS ESTADOS', IDINTEGRADOR: 1, IDOWNER: null,
        });
        await insert('MLMCM', {
            IDMCM: 601, SNMCM: 'MCM-ESTADOS-01', DSMCM: 'PORTARIA', STMCM: 1,
            IDINSTALL: exports.CONDO_ESTADOS_ID, IDENDERECO: 600,
            UUIDMCM: 'DDDDDDD6-0000-4000-8000-000000000601',
            DHATIVACAO: new Date('2024-01-10T12:00:00Z'),
            CAHTAVALIDITYMIN: 1440, APROVACAOAUTOMATICA: 1, FLBLOCKCADEIRANTE: 0, ENABLEOFFLINEPICKUP: 1,
            ISBROKER_MODULOCKER: 1, TECNOLOGIACOMUNICACAO: 2, VERSAOTABLET: '5.1.0', ETIQUETAMCM: 'ETQ-EST-01',
            MANAGEMENTNODEJS: 0, ISUPGRADED: 0,
        });
        await insert('MLMODULE', { IDMODULE: 601, IDMCM: 601, NRORDER: 1, DSMODULE: 'MODULO ESTADOS', SNMODULE: 'MOD-EST-01', IDTEMPLATEBOX: 61, STMLMODULE: 1 });
        await insert('MLUNIDADELOGICA', {
            IDUNIDADELOGICA: 601, IDMODULE: 601, IDMODELONEGOCIO: 61, DSUNIDADE: 'PORTARIA',
            STUNIDADELOGICA: 0, UUIDUNIDADELOGICA: 'EEEEEEE6-0000-4000-8000-000000000601',
            DHATIVACAO: new Date('2024-01-10T12:00:00Z'),
        });
        await insert('MLBOX', {
            IDBOX: 601, IDUNIDADELOGICA: 601, NUMERO: 1, TAG: 7,
            IDTAMANHOBOX: 61, IDPARAMETRO: 1,
            LINHA: 1, COLUNA: 1, SITUACAO: 0, CHANNEL: 0, DRIVERBOX: 1,
        });
        await insert('MLUSUARIO', {
            IDUSUARIO: exports.RESIDENT_ESTADOS_ID, NMUSUARIO: 'MORADOR DOS ESTADOS', TELEFONE: '11999996001',
            UUIDUSUARIO: 'CCCCCCC6-0000-4000-8000-000000006001', GUID: 'c'.repeat(64), TOKEN: 'fcm-6001',
            APPVERSION: '2.4.0', SYSTEMOP: 'android', FLCADEIRANTE: 0, FLRECEIVEINCOMMONBOXES: 1,
        });
        for (const estado of exports.TODOS_OS_ESTADOS) {
            const id = (0, exports.transacaoNoEstado)(estado);
            await insert('MLTRANSACAO', {
                IDTRANSACAO: id, IDUSUARIODEST: exports.RESIDENT_ESTADOS_ID,
                UUIDTRANSACAO: `96000000-0000-4000-8000-${String(estado).padStart(12, '0')}`,
                DHTRANSACAO: new Date('2026-11-17T14:00:00Z'), DHVALIDITY: new Date('2026-11-19T14:00:00Z'),
                STTRANSACAO: estado, DTSTTRANSACAO: new Date('2026-11-17T18:30:00Z'),
                ENTREGADOR: null, DELIVERYMODE: null, OBS: null, PSW: null,
            });
            await insert('MLLOCACAO', {
                IDLOCACAO: 6000 + estado, IDTRANSACAO: id, IDMCM: 601, IDBOX: 601,
                DHINICIO: new Date('2026-11-17T14:00:00Z'),
            });
        }
    });
}
//# sourceMappingURL=legacy-resident-delivery-states.fixture.js.map