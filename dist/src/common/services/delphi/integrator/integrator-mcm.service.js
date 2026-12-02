"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IntegratorMcmService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const typeorm_2 = require("@nestjs/typeorm");
const mcm_http_client_helper_1 = require("../../../helper/mcm-http-client.helper");
let IntegratorMcmService = class IntegratorMcmService {
    constructor(dataSource, mcmHttpClient) {
        this.dataSource = dataSource;
        this.mcmHttpClient = mcmHttpClient;
    }
    async IntegratorMCMSearch(payload) {
        let whereString = '';
        let orderString = '';
        let searchParam = null;
        switch (payload.typeSearch) {
            case 0:
                whereString = ' WHERE M.IDMCM = @0';
                searchParam = parseInt(payload.search, 10) || 0;
                break;
            case 1:
                whereString = ' WHERE M.SNMCM = @0';
                searchParam = payload.search;
                break;
            case 2:
                orderString = ' ORDER BY M.DSMCM ';
                break;
            case 4:
                whereString = ' WHERE I.IDINTEGRADOR = @0';
                searchParam = parseInt(payload.search, 10) || 0;
                break;
            case 5:
                whereString = ' WHERE A.IDSITE = @0';
                searchParam = payload.search;
                break;
            case 6:
                whereString = ' WHERE I.UUIDINTEGRADOR = TRY_CONVERT(UNIQUEIDENTIFIER, @0)';
                searchParam = payload.search;
                break;
            case 3:
                break;
            default:
                throw new common_1.BadRequestException('Invalid Type Search');
        }
        const params = searchParam !== null ? [searchParam] : [];
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        try {
            try {
                const rsMCMs = await queryRunner.query(`
        DECLARE @TempMCM TABLE (IDMCM INT, IDENDERECO INT);

        INSERT INTO @TempMCM (IDMCM, IDENDERECO)
        SELECT M.IDMCM, M.IDENDERECO FROM MLMCM M
        JOIN MLINSTALL A ON (M.IDINSTALL = A.IDINSTALL)
        LEFT JOIN MLINTEGRADOR I ON (A.IDINTEGRADOR = I.IDINTEGRADOR AND I.IDAPPNOTIFICACAO <> 1)
        ${whereString};

        SELECT M.IDMCM, M.IDENDERECO, M.IDMODELOMCM, A.IDSITE, A.DSINSTALL, A.UUIDINSTALL, M.UUIDMCM,
        M.SNMCM, M.DHINSTALACAO, M.DHATIVACAO, M.UID, M.SEED, M.DSMCM, M.OBS, M.CONNID, M.LAT, M.LON, M.IP,
        E.LOGRADOURO, E.NUMERO, E.BAIRRO, E.CEP, C.DSCIDADE, U.DSUF
        FROM MLMCM M
        JOIN @TempMCM TM ON (M.IDMCM = TM.IDMCM)
        JOIN MLINSTALL A ON (M.IDINSTALL = A.IDINSTALL)
        JOIN MLENDERECO E ON (E.IDENDERECO = M.IDENDERECO)
        JOIN MLCIDADE C ON (C.IDCIDADE = E.IDCIDADE)
        JOIN MLUF U ON (U.IDUF = C.IDUF)
        ${orderString};
      `, params);
                if (!rsMCMs || rsMCMs.length === 0) {
                    return [];
                }
                const rsComplementos = await queryRunner.query(`
        DECLARE @TempMCM TABLE (IDMCM INT, IDENDERECO INT);
        INSERT INTO @TempMCM (IDMCM, IDENDERECO)
        SELECT M.IDMCM, M.IDENDERECO FROM MLMCM M
        JOIN MLINSTALL A ON (M.IDINSTALL = A.IDINSTALL)
        LEFT JOIN MLINTEGRADOR I ON (A.IDINTEGRADOR = I.IDINTEGRADOR AND I.IDAPPNOTIFICACAO <> 1)
        ${whereString};

        SELECT C.IDCOMPLEMENTO, C.IDENDERECO, C.IDTIPOCOMPLEMENTO, C.VLCOMPLEMENTO, TC.DSCOMPLEMENTO
        FROM MLCOMPLEMENTO C
        JOIN @TempMCM TM ON (C.IDENDERECO = TM.IDENDERECO)
        JOIN MLTIPOCOMPLEMENTO TC ON (C.IDTIPOCOMPLEMENTO = TC.IDTIPOCOMPLEMENTO);
      `, params);
                const rsTipoComplementos = await queryRunner.query(`
        DECLARE @TempMCM TABLE (IDMCM INT, IDENDERECO INT);
        INSERT INTO @TempMCM (IDMCM, IDENDERECO)
        SELECT M.IDMCM, M.IDENDERECO FROM MLMCM M
        JOIN MLINSTALL A ON (M.IDINSTALL = A.IDINSTALL)
        LEFT JOIN MLINTEGRADOR I ON (A.IDINTEGRADOR = I.IDINTEGRADOR AND I.IDAPPNOTIFICACAO <> 1)
        ${whereString};

        SELECT DISTINCT MCMT.IDMCM, MC.IDTIPOCOMPLEMENTO, MT.DSCOMPLEMENTO, MT.UUIDTIPOCOMPLEMENTO, MCMT.ORDEM
        FROM MLMCM_MLTIPOCOMPLEMENTO MC
        JOIN MLTIPOCOMPLEMENTO MT ON (MC.IDTIPOCOMPLEMENTO = MT.IDTIPOCOMPLEMENTO)
        JOIN MLMCM_MLTIPOCOMPLEMENTO MCMT ON (MCMT.IDTIPOCOMPLEMENTO = MT.IDTIPOCOMPLEMENTO)
        JOIN @TempMCM TM ON (MCMT.IDMCM = TM.IDMCM) ORDER BY MCMT.ORDEM;
      `, params);
                const rsRestrictions = await queryRunner.query(`
        DECLARE @TempMCM TABLE (IDMCM INT, IDENDERECO INT);
        INSERT INTO @TempMCM (IDMCM, IDENDERECO)
        SELECT M.IDMCM, M.IDENDERECO FROM MLMCM M
        JOIN MLINSTALL A ON (M.IDINSTALL = A.IDINSTALL)
        LEFT JOIN MLINTEGRADOR I ON (A.IDINTEGRADOR = I.IDINTEGRADOR AND I.IDAPPNOTIFICACAO <> 1)
        ${whereString};

        SELECT RM.IDMCM, RA.IDRESTRICAOACESSO, RA.DSRESTRICAO, RA.DHINICIO, RA.DHFIM
        FROM MLRESTRICAOACESSO RA
        JOIN MLRESTRICAOACESSO_MLMCM RM ON (RA.IDRESTRICAOACESSO = RM.IDRESTRICAOACESSO)
        JOIN @TempMCM TM ON (RM.IDMCM = TM.IDMCM);
      `, params);
                const rsPermissions = await queryRunner.query(`
        DECLARE @TempMCM TABLE (IDMCM INT, IDENDERECO INT);
        INSERT INTO @TempMCM (IDMCM, IDENDERECO)
        SELECT M.IDMCM, M.IDENDERECO FROM MLMCM M
        JOIN MLINSTALL A ON (M.IDINSTALL = A.IDINSTALL)
        LEFT JOIN MLINTEGRADOR I ON (A.IDINTEGRADOR = I.IDINTEGRADOR AND I.IDAPPNOTIFICACAO <> 1)
        ${whereString};

        SELECT MC.IDMCM, TP.IDTEMPLATEPERIODO, TP.DSTEMPLATEPERIODO, P.IDPERIODO, P.DIASEMANA, P.HINICIO, P.HFIM
        FROM MLTEMPLATEPERIODO TP
        JOIN MLPERIODO P ON (P.IDTEMPLATEPERIODO = TP.IDTEMPLATEPERIODO)
        JOIN MLMCM_MLTEMPLATEPERIODO MC ON (MC.IDTEMPLATEPERIODO = TP.IDTEMPLATEPERIODO)
        JOIN @TempMCM TM ON (MC.IDMCM = TM.IDMCM);
      `, params);
                const rsModules = await queryRunner.query(`
        DECLARE @TempMCM TABLE (IDMCM INT, IDENDERECO INT);
        INSERT INTO @TempMCM (IDMCM, IDENDERECO)
        SELECT M.IDMCM, M.IDENDERECO FROM MLMCM M
        JOIN MLINSTALL A ON (M.IDINSTALL = A.IDINSTALL)
        LEFT JOIN MLINTEGRADOR I ON (A.IDINTEGRADOR = I.IDINTEGRADOR AND I.IDAPPNOTIFICACAO <> 1)
        ${whereString};

        SELECT MO.IDMCM, MO.IDMODULE, MO.NRORDER, MO.DSMODULE, MO.OBS, MO.SNMODULE, MO.BRIDGEUID, MO.BRIDGEADDR, MO.IDTEMPLATEBOX
        FROM MLMODULE MO
        JOIN @TempMCM TM ON (MO.IDMCM = TM.IDMCM) ORDER BY MO.BRIDGEADDR;
      `, params);
                const rsBoxes = await queryRunner.query(`
        DECLARE @TempMCM TABLE (IDMCM INT, IDENDERECO INT);
        INSERT INTO @TempMCM (IDMCM, IDENDERECO)
        SELECT M.IDMCM, M.IDENDERECO FROM MLMCM M
        JOIN MLINSTALL A ON (M.IDINSTALL = A.IDINSTALL)
        LEFT JOIN MLINTEGRADOR I ON (A.IDINTEGRADOR = I.IDINTEGRADOR AND I.IDAPPNOTIFICACAO <> 1)
        ${whereString};

        SELECT MO.IDMODULE, BX.IDBOX, OW.IDOWNER, OW.RAZAOSOCIAL, OW.CNPJ, MN.IDMODELONEGOCIO, MN.DSMODELONEGOCIO, MN.BOXEXCLUSIVO,
        BX.IDPARAMETRO, BX.IDUNIDADELOGICA, BX.IDTAMANHOBOX, BX.IDTEMPLATEBOXDETAIL,
        BX.SITUACAO, BX.DHINSTALACAO, BX.DHATIVACAO, BX.DHDESINSTALACAO,
        BX.LINHA, BX.COLUNA, BX.NUMERO, BX.CHANNEL, BX.TAG, TB.IDTAMANHOBOX AS TB_IDTAMANHOBOX, TB.ALTURA, TB.LARGURA,
        TB.PROFUNDIDADE, TB.SKU, TB.DESCRICAO, TP.IDMLTIPOBOX, TP.DSTIPOBOX, PR.DSPARAMETRO
        FROM MLBOX BX
        JOIN MLUNIDADELOGICA UL ON (UL.IDUNIDADELOGICA = BX.IDUNIDADELOGICA)
        JOIN MLMODULE MO ON (MO.IDMODULE = UL.IDMODULE)
        JOIN @TempMCM TM ON (MO.IDMCM = TM.IDMCM)
        LEFT JOIN MLOWNER_MLUNIDADELOGICA OL ON (OL.IDUNIDADELOGICA = UL.IDUNIDADELOGICA)
        LEFT JOIN MLOWNER OW ON (OW.IDOWNER = OL.IDOWNER)
        JOIN MLMODELONEGOCIO MN ON (MN.IDMODELONEGOCIO = UL.IDMODELONEGOCIO)
        JOIN MLTAMANHOBOX TB ON (TB.IDTAMANHOBOX = BX.IDTAMANHOBOX)
        JOIN MLTIPOBOX TP ON (TB.IDMLTIPOBOX = TP.IDMLTIPOBOX)
        LEFT JOIN MLPARAMETRO PR ON (PR.IDPARAMETRO = BX.IDPARAMETRO) ORDER BY BX.IDBOX;
      `, params);
                const rsParameters = await queryRunner.query(`
        DECLARE @TempMCM TABLE (IDMCM INT, IDENDERECO INT);
        INSERT INTO @TempMCM (IDMCM, IDENDERECO)
        SELECT M.IDMCM, M.IDENDERECO FROM MLMCM M
        JOIN MLINSTALL A ON (M.IDINSTALL = A.IDINSTALL)
        LEFT JOIN MLINTEGRADOR I ON (A.IDINTEGRADOR = I.IDINTEGRADOR AND I.IDAPPNOTIFICACAO <> 1)
        ${whereString};

        SELECT BX.IDBOX, PD.IDPARAMETRODETAIL, PD.IDPARAMETRO, PD.CHAVE, PD.VALOR
        FROM MLPARAMETRODETAIL PD
        JOIN MLBOX BX ON (PD.IDPARAMETRO = ISNULL(BX.IDPARAMETRO, 0))
        JOIN MLUNIDADELOGICA UL ON (UL.IDUNIDADELOGICA = BX.IDUNIDADELOGICA)
        JOIN MLMODULE MO ON (MO.IDMODULE = UL.IDMODULE)
        JOIN @TempMCM TM ON (MO.IDMCM = TM.IDMCM);
      `, params);
                const listMCMs = [];
                const dictMCM = new Map();
                const dictEndereco = new Map();
                const dictModule = new Map();
                const dictBox = new Map();
                for (const row of rsMCMs) {
                    const mcm = {
                        ...row,
                        UUIDINSTALL: row.UUIDINSTALL,
                        UUIDMCM: row.UUIDMCM,
                        COMPLEMENTO: [],
                        TIPOCOMPLEMENTO: [],
                        RESTRICTIONS: [],
                        ACCESSPERIOD: [],
                        MODULE: []
                    };
                    listMCMs.push(mcm);
                    if (!dictMCM.has(mcm.IDMCM))
                        dictMCM.set(mcm.IDMCM, []);
                    dictMCM.get(mcm.IDMCM).push(mcm);
                    if (!dictEndereco.has(mcm.IDENDERECO))
                        dictEndereco.set(mcm.IDENDERECO, []);
                    dictEndereco.get(mcm.IDENDERECO).push(mcm);
                }
                for (const row of rsComplementos) {
                    const mcms = dictEndereco.get(row.IDENDERECO) || [];
                    mcms.forEach(mcm => mcm.COMPLEMENTO.push(row));
                }
                for (const row of rsTipoComplementos) {
                    const mcms = dictMCM.get(row.IDMCM) || [];
                    mcms.forEach(mcm => mcm.TIPOCOMPLEMENTO.push({
                        ...row,
                        UUIDTIPOCOMPLEMENTO: row.UUIDTIPOCOMPLEMENTO
                    }));
                }
                for (const row of rsRestrictions) {
                    const mcms = dictMCM.get(row.IDMCM) || [];
                    mcms.forEach(mcm => mcm.RESTRICTIONS.push({
                        IDACCESSRESTRICT: row.IDRESTRICAOACESSO,
                        DSRESTRICT: row.DSRESTRICAO,
                        DHBEGIN: row.DHINICIO,
                        DHEND: row.DHFIM
                    }));
                }
                for (const row of rsPermissions) {
                    const mcms = dictMCM.get(row.IDMCM) || [];
                    mcms.forEach(mcm => mcm.ACCESSPERIOD.push({
                        IDTEMPLATEPERIOD: row.IDTEMPLATEPERIODO,
                        DSPERIOD: row.DSTEMPLATEPERIODO,
                        IDPERIOD: row.IDPERIODO,
                        DAYOFWEEK: row.DIASEMANA,
                        DHBEGIN: row.HINICIO,
                        DHEND: row.HFIM
                    }));
                }
                for (const row of rsModules) {
                    const mcms = dictMCM.get(row.IDMCM) || [];
                    const moduleItem = { ...row, BOX: [] };
                    mcms.forEach(mcm => mcm.MODULE.push(moduleItem));
                    if (!dictModule.has(moduleItem.IDMODULE))
                        dictModule.set(moduleItem.IDMODULE, []);
                    dictModule.get(moduleItem.IDMODULE).push(moduleItem);
                }
                for (const row of rsBoxes) {
                    const modules = dictModule.get(row.IDMODULE) || [];
                    const boxItem = {
                        ...row,
                        TAGR: row.NUMERO,
                        DSSIZE: row.DESCRICAO,
                        PARAMETERS: []
                    };
                    modules.forEach(mod => mod.BOX.push(boxItem));
                    if (!dictBox.has(boxItem.IDBOX))
                        dictBox.set(boxItem.IDBOX, []);
                    dictBox.get(boxItem.IDBOX).push(boxItem);
                }
                for (const row of rsParameters) {
                    const boxes = dictBox.get(row.IDBOX) || [];
                    boxes.forEach(box => box.PARAMETERS.push({
                        IDPARAMETER: row.IDPARAMETRO,
                        IDPARAMETERDETAIL: row.IDPARAMETRODETAIL,
                        KEY: row.CHAVE,
                        VALUE: row.VALOR
                    }));
                }
                return listMCMs;
            }
            catch (error) {
                console.log('Erro completo (JSON):', JSON.stringify(error, null, 2));
                if (error instanceof common_1.BadRequestException) {
                    throw error;
                }
                const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
                throw new common_1.InternalServerErrorException(errorMessage);
            }
        }
        finally {
            await queryRunner.release();
        }
    }
    async IntegratorGetStatus(uuidMcm) {
        const sqlGetMcm = `
      SELECT IDMCM, IP, ISBROKER_MODULOCKER, SNMCM 
      FROM MLMCM 
      WHERE TRY_CONVERT(UNIQUEIDENTIFIER, UUIDMCM) = TRY_CONVERT(UNIQUEIDENTIFIER, @0)
    `;
        const mcmResult = await this.dataSource.query(sqlGetMcm, [uuidMcm]);
        if (!mcmResult || mcmResult.length === 0) {
            throw new common_1.NotFoundException('MCM não localizado.');
        }
        const { IP, IDMCM, ISBROKER_MODULOCKER, SNMCM } = mcmResult[0];
        const idMcmNum = Number(IDMCM);
        const actionJson = {
            tid: idMcmNum,
            command: 0,
            args: {},
        };
        try {
            const response = await this.mcmHttpClient.post({
                ip: IP,
                idMcm: idMcmNum,
                isBroker: ISBROKER_MODULOCKER,
                snMcm: SNMCM,
                routeType: 'command',
            }, actionJson, 40000);
            return response.data;
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            throw new common_1.BadRequestException(`Falha ao acessar MCM: ${msg}`);
        }
    }
};
exports.IntegratorMcmService = IntegratorMcmService;
exports.IntegratorMcmService = IntegratorMcmService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_2.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_1.DataSource,
        mcm_http_client_helper_1.McmHttpClientHelper])
], IntegratorMcmService);
//# sourceMappingURL=integrator-mcm.service.js.map