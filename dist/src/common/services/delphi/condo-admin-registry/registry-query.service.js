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
var RegistryQueryService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RegistryQueryService = exports.RegistryModulockerNotFoundError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const legacy_registry_constants_1 = require("../../../constants/legacy-registry.constants");
const box_helper_1 = require("../../../helper/box.helper");
class RegistryModulockerNotFoundError extends Error {
}
exports.RegistryModulockerNotFoundError = RegistryModulockerNotFoundError;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
let RegistryQueryService = RegistryQueryService_1 = class RegistryQueryService {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async search(query) {
        const offset = Math.max(0, Math.trunc(Number(query?.offset) || 0));
        const limit = Math.min(RegistryQueryService_1.MAX_PAGE, Math.max(1, Math.trunc(Number(query?.limit) || 20)));
        const params = [offset, limit];
        const term = String(query?.search ?? '').trim();
        let filter = '1 = 1';
        if (term) {
            params.push(`%${term}%`);
            const like = `@${params.length - 1}`;
            const byId = /^\d+$/.test(term) ? `M.IDMCM = ${Number(term)} OR ` : '';
            filter = `( ${byId}M.DSMCM LIKE ${like} OR C.DSCIDADE LIKE ${like} OR U.UF LIKE ${like}`
                + ` OR I.DSINSTALL LIKE ${like} OR I.IDSITE LIKE ${like} OR M.SNMCM LIKE ${like} )`;
        }
        const rows = await this.dataSource.query(`
            SELECT M.IDMCM, LOWER(CONVERT(VARCHAR(36), M.UUIDMCM)) uuidMcm, M.DSMCM, M.SNMCM, MM.DSMODELOMCM,
                   M.STMCM, SM.NOME statusName, I.IDSITE, LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) uuidInstall,
                   E.LOGRADOURO, E.NUMERO, E.COMPLEMENTO, E.BAIRRO, E.CEP, C.DSCIDADE, U.UF,
                   INT.NMINTEGRADOR, G.DSGRUPOUSUARIO, I.DSINSTALL, M.PROTOBUFFER, SP.NOME protobufferName,
                   M.MANAGEMENTNODEJS,
                   ( SELECT COUNT(*) FROM MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK)
                      WHERE GU.IDGRUPOUSUARIO = G.IDGRUPOUSUARIO AND ISNULL(GU.STUSUARIO, 0) = 0 ) activeUsers,
                   COUNT(*) OVER () total
            FROM MLMCM M WITH(NOLOCK)
                LEFT JOIN MLSTMCM SM WITH(NOLOCK) ON ( SM.IDSTMCM = M.STMCM )
                LEFT JOIN MLMODELOMCM MM WITH(NOLOCK) ON ( MM.IDMODELOMCM = M.IDMODELOMCM )
                LEFT JOIN MLENDERECO E WITH(NOLOCK) ON ( E.IDENDERECO = M.IDENDERECO )
                LEFT JOIN MLCIDADE C WITH(NOLOCK) ON ( C.IDCIDADE = E.IDCIDADE )
                LEFT JOIN MLUF U WITH(NOLOCK) ON ( U.IDUF = C.IDUF )
                LEFT JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = M.IDINSTALL )
                LEFT JOIN MLINTEGRADOR INT WITH(NOLOCK) ON ( INT.IDINTEGRADOR = I.IDINTEGRADOR )
                LEFT JOIN MLSTPROTOBUFFER SP WITH(NOLOCK) ON ( SP.IDSTPROTOBUFFER = M.PROTOBUFFER )
                OUTER APPLY ( ${RegistryQueryService_1.groupOfMcm('M.IDMCM')} ) G
            WHERE ${filter}
            ORDER BY M.IDMCM DESC
            OFFSET @0 ROWS FETCH NEXT @1 ROWS ONLY
        `, params) ?? [];
        return {
            info: { total: Number(rows[0]?.total ?? 0), size: rows.length, offset, limit },
            data: rows.map((row) => ({
                id: row.uuidMcm,
                legacyId: Number(row.IDMCM),
                description: row.DSMCM ?? '',
                serialNumber: row.SNMCM ?? '',
                model: row.DSMODELOMCM ?? null,
                status: { id: RegistryQueryService_1.number(row.STMCM), name: row.statusName ?? null },
                condoId: row.uuidInstall ?? null,
                condoDescription: row.DSINSTALL ?? '',
                site: row.IDSITE ?? '',
                address: {
                    street: row.LOGRADOURO ?? '',
                    number: row.NUMERO ?? '',
                    complement: row.COMPLEMENTO ?? '',
                    district: row.BAIRRO ?? '',
                    zipCode: row.CEP ?? '',
                    city: row.DSCIDADE ?? '',
                    uf: row.UF ?? '',
                },
                integrator: row.NMINTEGRADOR ?? null,
                userGroup: row.DSGRUPOUSUARIO ?? null,
                activeUsers: Number(row.activeUsers ?? 0),
                protobuffer: RegistryQueryService_1.ref(row.PROTOBUFFER, row.protobufferName),
                managementNodejs: Number(row.MANAGEMENTNODEJS ?? 0) === 1,
            })),
        };
    }
    async find(uuid) {
        const mcm = await this.findMcm(uuid);
        const idMcm = Number(mcm.IDMCM);
        const [complementTypes, modules, boxes, settings, group] = await Promise.all([
            this.dataSource.query(`
                SELECT T.IDTIPOCOMPLEMENTO, LOWER(CONVERT(VARCHAR(36), T.UUIDTIPOCOMPLEMENTO)) uuid,
                       T.DSCOMPLEMENTO, MT.ORDEM
                FROM MLMCM_MLTIPOCOMPLEMENTO MT WITH(NOLOCK)
                    JOIN MLTIPOCOMPLEMENTO T WITH(NOLOCK) ON ( T.IDTIPOCOMPLEMENTO = MT.IDTIPOCOMPLEMENTO )
                WHERE MT.IDMCM = @0
                ORDER BY MT.ORDEM, T.IDTIPOCOMPLEMENTO
            `, [idMcm]),
            this.dataSource.query(`
                SELECT MD.IDMODULE, MD.NRORDER, MD.DSMODULE, MD.OBS, MD.SNMODULE, MD.BRIDGEADDR,
                       MD.IDTEMPLATEBOX, TB.DSTEMPLATEBOX,
                       UL.IDUNIDADELOGICA, LOWER(CONVERT(VARCHAR(36), UL.UUIDUNIDADELOGICA)) uuidUnidadeLogica,
                       UL.DSUNIDADE, UL.IDMODELONEGOCIO, MN.DSMODELONEGOCIO, UL.STUNIDADELOGICA
                FROM MLMODULE MD WITH(NOLOCK)
                    LEFT JOIN MLTEMPLATEBOX TB WITH(NOLOCK) ON ( TB.IDTEMPLATEBOX = MD.IDTEMPLATEBOX )
                    LEFT JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDMODULE = MD.IDMODULE )
                    LEFT JOIN MLMODELONEGOCIO MN WITH(NOLOCK) ON ( MN.IDMODELONEGOCIO = UL.IDMODELONEGOCIO )
                WHERE MD.IDMCM = @0
                ORDER BY MD.NRORDER, MD.IDMODULE
            `, [idMcm]),
            this.dataSource.query(`
                SELECT B.IDBOX, B.IDUNIDADELOGICA, MD.IDMODULE, B.TAG, B.NUMERO, B.LINHA, B.COLUNA, B.SITUACAO,
                       B.IDPARAMETRO, P.DSPARAMETRO, B.IDTAMANHOBOX, T.DESCRICAO, T.ALTURA, T.LARGURA, T.PROFUNDIDADE
                FROM MLBOX B WITH(NOLOCK)
                    JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDUNIDADELOGICA = B.IDUNIDADELOGICA )
                    JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMODULE = UL.IDMODULE )
                    LEFT JOIN MLPARAMETRO P WITH(NOLOCK) ON ( P.IDPARAMETRO = B.IDPARAMETRO )
                    LEFT JOIN MLTAMANHOBOX T WITH(NOLOCK) ON ( T.IDTAMANHOBOX = B.IDTAMANHOBOX )
                WHERE MD.IDMCM = @0
                ORDER BY MD.NRORDER, B.NUMERO, B.IDBOX
            `, [idMcm]),
            this.dataSource.query(`
                SELECT 'operational' source, CHAVE, VALOR FROM MLPARAMETROOPERACIONAL WITH(NOLOCK)
                 WHERE IDMCM = @0 AND CHAVE IN (@1, @2, @3)
                UNION ALL
                SELECT 'mcm' source, CHAVE, VALOR FROM MLMCMPARAMETER WITH(NOLOCK)
                 WHERE IDMCM = @0 AND CHAVE = @4
            `, [
                idMcm,
                legacy_registry_constants_1.LEGACY_DELIVERY_SETTING_KEYS.deliverer,
                legacy_registry_constants_1.LEGACY_DELIVERY_SETTING_KEYS.sirenMode,
                legacy_registry_constants_1.LEGACY_DELIVERY_SETTING_KEYS.regularDeliveryMode,
                legacy_registry_constants_1.LEGACY_DELIVERY_SETTING_KEYS.viewQrCode,
            ]),
            this.dataSource.query(`
                SELECT G.IDGRUPOUSUARIO, G.DSGRUPOUSUARIO, BO.IDGRUPOUSUARIO idBackoffice, BO.DSGRUPO
                FROM ( ${RegistryQueryService_1.groupOfMcm('@0')} ) G
                    OUTER APPLY (
                        SELECT TOP 1 B.IDGRUPOUSUARIO, B.DSGRUPO FROM MLGRUPOUSUARIOBACKOFFICE B WITH(NOLOCK)
                        WHERE B.IDUNIDADELOGICA = G.IDUNIDADELOGICA ORDER BY B.IDGRUPOUSUARIO
                    ) BO
            `, [idMcm]),
        ]);
        const settingOf = (key) => (settings ?? []).find((row) => row.CHAVE === key)?.VALOR ?? null;
        const option = (value, options) => value === null ? null : { value: Number(value), name: options[String(Number(value))] ?? null };
        const boxesOf = (idModule) => (boxes ?? [])
            .filter((box) => Number(box.IDMODULE) === idModule)
            .map((box) => RegistryQueryService_1.boxView(box));
        return {
            id: mcm.uuidMcm,
            legacyId: idMcm,
            serialNumber: mcm.SNMCM ?? '',
            label: mcm.ETIQUETAMCM ?? '',
            description: mcm.DSMCM ?? '',
            notes: mcm.OBS ?? '',
            ip: mcm.IP ?? '',
            status: { id: RegistryQueryService_1.number(mcm.STMCM), name: mcm.statusName ?? null },
            installedAt: mcm.DHINSTALACAO ?? null,
            activatedAt: mcm.DHATIVACAO ?? null,
            uninstalledAt: mcm.DHDESINSTALACAO ?? null,
            automaticApprove: Number(mcm.APROVACAOAUTOMATICA ?? 0) === 1,
            cahtaValidityMinutes: RegistryQueryService_1.number(mcm.CAHTAVALIDITYMIN),
            partner: RegistryQueryService_1.ref(mcm.IDPARCEIRO, mcm.partnerName),
            modality: RegistryQueryService_1.ref(mcm.IDMODALIDADE, mcm.modalityName),
            contractType: RegistryQueryService_1.ref(mcm.IDTIPOCONTRATO, mcm.contractTypeName),
            conciergeType: RegistryQueryService_1.ref(mcm.IDTIPOPORTARIA, mcm.conciergeTypeName),
            model: RegistryQueryService_1.ref(mcm.IDMODELOMCM, mcm.DSMODELOMCM),
            blockHandicap: Number(mcm.FLBLOCKCADEIRANTE ?? 0) === 1,
            protobuffer: RegistryQueryService_1.ref(mcm.PROTOBUFFER, mcm.protobufferName),
            broker: Number(mcm.ISBROKER_MODULOCKER ?? 0) === 1,
            tabletVersion: mcm.VERSAOTABLET ?? '',
            latitude: mcm.LAT ?? null,
            longitude: mcm.LON ?? null,
            deliverySettings: {
                deliverer: option(settingOf(legacy_registry_constants_1.LEGACY_DELIVERY_SETTING_KEYS.deliverer), legacy_registry_constants_1.LEGACY_DELIVERER_OPTIONS),
                sirenMode: option(settingOf(legacy_registry_constants_1.LEGACY_DELIVERY_SETTING_KEYS.sirenMode), legacy_registry_constants_1.LEGACY_SIREN_MODE_OPTIONS),
                regularDeliveryMode: option(settingOf(legacy_registry_constants_1.LEGACY_DELIVERY_SETTING_KEYS.regularDeliveryMode), legacy_registry_constants_1.LEGACY_REGULAR_DELIVERY_MODE_OPTIONS),
                viewQrCode: settingOf(legacy_registry_constants_1.LEGACY_DELIVERY_SETTING_KEYS.viewQrCode) === null
                    ? null
                    : Number(settingOf(legacy_registry_constants_1.LEGACY_DELIVERY_SETTING_KEYS.viewQrCode)) === 1,
            },
            condo: {
                id: mcm.uuidInstall ?? null,
                legacyId: RegistryQueryService_1.number(mcm.IDINSTALL),
                site: mcm.IDSITE ?? '',
                description: mcm.DSINSTALL ?? '',
                integrator: mcm.IDINTEGRADOR === null || mcm.IDINTEGRADOR === undefined ? null : {
                    id: Number(mcm.IDINTEGRADOR),
                    uuid: mcm.uuidIntegrador ?? null,
                    name: mcm.NMINTEGRADOR ?? '',
                },
            },
            owner: {
                legacyId: RegistryQueryService_1.number(mcm.IDOWNER),
                razaoSocial: mcm.RAZAOSOCIAL ?? '',
                cnpj: mcm.CNPJ ?? '',
            },
            address: {
                legacyId: RegistryQueryService_1.number(mcm.IDENDERECO),
                street: mcm.LOGRADOURO ?? '',
                number: mcm.NUMERO ?? '',
                complement: mcm.COMPLEMENTO ?? '',
                district: mcm.BAIRRO ?? '',
                zipCode: mcm.CEP ?? '',
                city: mcm.IDCIDADE === null || mcm.IDCIDADE === undefined ? null : {
                    id: Number(mcm.IDCIDADE),
                    name: mcm.DSCIDADE ?? '',
                    uf: mcm.UF ?? '',
                },
            },
            complementTypes: (complementTypes ?? []).map((row) => ({
                id: Number(row.IDTIPOCOMPLEMENTO),
                uuid: row.uuid,
                name: row.DSCOMPLEMENTO ?? '',
                order: RegistryQueryService_1.number(row.ORDEM),
            })),
            userGroup: group?.[0] ? {
                legacyId: Number(group[0].IDGRUPOUSUARIO),
                name: group[0].DSGRUPOUSUARIO ?? '',
                backoffice: group[0].idBackoffice === null || group[0].idBackoffice === undefined ? null : {
                    legacyId: Number(group[0].idBackoffice),
                    name: group[0].DSGRUPO ?? '',
                },
            } : null,
            modules: (modules ?? []).map((row) => ({
                legacyId: Number(row.IDMODULE),
                order: RegistryQueryService_1.number(row.NRORDER),
                description: row.DSMODULE ?? '',
                notes: row.OBS ?? '',
                serialNumber: row.SNMODULE ?? '',
                bridgeAddr: RegistryQueryService_1.number(row.BRIDGEADDR),
                template: RegistryQueryService_1.ref(row.IDTEMPLATEBOX, row.DSTEMPLATEBOX),
                logicalUnit: row.IDUNIDADELOGICA === null || row.IDUNIDADELOGICA === undefined ? null : {
                    legacyId: Number(row.IDUNIDADELOGICA),
                    uuid: row.uuidUnidadeLogica,
                    description: row.DSUNIDADE ?? '',
                    status: RegistryQueryService_1.number(row.STUNIDADELOGICA),
                    businessModel: RegistryQueryService_1.ref(row.IDMODELONEGOCIO, row.DSMODELONEGOCIO),
                },
                boxes: boxesOf(Number(row.IDMODULE)),
            })),
        };
    }
    async notifications(uuid, search) {
        const mcm = await this.findMcm(uuid);
        const params = [Number(mcm.IDMCM)];
        const term = String(search ?? '').trim();
        let filter = '1 = 1';
        if (term) {
            params.push(`%${term}%`, /^\d+$/.test(term) ? Number(term) : 0);
            filter = '( N.TAG = @2 OR N.DSNOTIFCODEEXT LIKE @1 OR N.DSNOTIFTAG LIKE @1 )';
        }
        const rows = await this.dataSource.query(`
            SELECT * FROM (
                SELECT TOP 5000 NM.IDNOTIFMCM, NM.DTCOMM, NG.DSNOTIFTAG, NC.DSNOTIFCODEEXT, B.TAG,
                       CAST(NM.OBJ AS VARCHAR(500)) OBJ
                FROM MLNOTIFMCM NM WITH(NOLOCK)
                    JOIN MLNOTIFTYPE NT WITH(NOLOCK) ON ( NM.TPNOTIF = NT.TPNOTIF )
                    JOIN MLNOTIFTAG NG WITH(NOLOCK) ON ( NM.TGNOTIF = NG.TGNOTIF )
                    JOIN MLNOTIFCODE NC WITH(NOLOCK) ON ( NM.CDNOTIF = NC.CDNOTIF )
                    LEFT JOIN MLBOX B WITH(NOLOCK) ON ( NM.IDBOX = B.IDBOX )
                WHERE NM.IDMCM = @0
                ORDER BY NM.IDNOTIFMCM DESC
            ) N
            WHERE ${filter}
            ORDER BY N.IDNOTIFMCM DESC
        `, params) ?? [];
        return rows.map((row) => ({
            legacyId: Number(row.IDNOTIFMCM),
            communicatedAt: row.DTCOMM ?? null,
            tag: row.DSNOTIFTAG ?? '',
            description: row.DSNOTIFCODEEXT ?? '',
            box: RegistryQueryService_1.number(row.TAG),
            payload: row.OBJ ?? null,
        }));
    }
    async findMcm(uuid) {
        if (!UUID.test(String(uuid ?? '')))
            throw new RegistryModulockerNotFoundError('Modulocker não localizado');
        const [mcm] = await this.dataSource.query(`
            SELECT M.IDMCM, LOWER(CONVERT(VARCHAR(36), M.UUIDMCM)) uuidMcm, M.SNMCM, M.ETIQUETAMCM, M.DSMCM, M.OBS,
                   M.IP, M.STMCM, SM.NOME statusName, M.DHINSTALACAO, M.DHATIVACAO, M.DHDESINSTALACAO,
                   M.APROVACAOAUTOMATICA, M.CAHTAVALIDITYMIN, M.FLBLOCKCADEIRANTE, M.ISBROKER_MODULOCKER,
                   M.VERSAOTABLET, M.LAT, M.LON, M.PROTOBUFFER, SP.NOME protobufferName,
                   M.IDPARCEIRO, PA.DESCR partnerName, M.IDMODALIDADE, MO.DESCR modalityName,
                   M.IDTIPOCONTRATO, TC.DESCR contractTypeName, M.IDTIPOPORTARIA, TP.DESCR conciergeTypeName,
                   M.IDMODELOMCM, MM.DSMODELOMCM,
                   M.IDINSTALL, LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) uuidInstall, I.IDSITE, I.DSINSTALL,
                   I.IDINTEGRADOR, LOWER(CONVERT(VARCHAR(36), INT.UUIDINTEGRADOR)) uuidIntegrador, INT.NMINTEGRADOR,
                   O.IDOWNER, O.RAZAOSOCIAL, O.CNPJ,
                   M.IDENDERECO, E.LOGRADOURO, E.NUMERO, E.COMPLEMENTO, E.BAIRRO, E.CEP, E.IDCIDADE, C.DSCIDADE, U.UF
            FROM MLMCM M WITH(NOLOCK)
                LEFT JOIN MLSTMCM SM WITH(NOLOCK) ON ( SM.IDSTMCM = M.STMCM )
                LEFT JOIN MLPARCEIRO PA WITH(NOLOCK) ON ( PA.IDPARCEIRO = M.IDPARCEIRO )
                LEFT JOIN MLMODALIDADE MO WITH(NOLOCK) ON ( MO.IDMODALIDADE = M.IDMODALIDADE )
                LEFT JOIN MLTIPOCONTRATO TC WITH(NOLOCK) ON ( TC.IDTIPOCONTRATO = M.IDTIPOCONTRATO )
                LEFT JOIN MLTIPOPORTARIA TP WITH(NOLOCK) ON ( TP.IDTIPOPORTARIA = M.IDTIPOPORTARIA )
                LEFT JOIN MLMODELOMCM MM WITH(NOLOCK) ON ( MM.IDMODELOMCM = M.IDMODELOMCM )
                LEFT JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = M.IDINSTALL )
                LEFT JOIN MLINTEGRADOR INT WITH(NOLOCK) ON ( INT.IDINTEGRADOR = I.IDINTEGRADOR )
                LEFT JOIN MLSTPROTOBUFFER SP WITH(NOLOCK) ON ( SP.IDSTPROTOBUFFER = M.PROTOBUFFER )
                OUTER APPLY ( ${RegistryQueryService_1.groupOfMcm('M.IDMCM')} ) G
                LEFT JOIN MLOWNER O WITH(NOLOCK)
                    ON ( O.IDOWNER = CASE WHEN G.IDOWNER > 0 THEN G.IDOWNER ELSE I.IDOWNER END )
                LEFT JOIN MLENDERECO E WITH(NOLOCK) ON ( E.IDENDERECO = M.IDENDERECO )
                LEFT JOIN MLCIDADE C WITH(NOLOCK) ON ( C.IDCIDADE = E.IDCIDADE )
                LEFT JOIN MLUF U WITH(NOLOCK) ON ( U.IDUF = C.IDUF )
            WHERE M.UUIDMCM = @0
        `, [String(uuid)]) ?? [];
        if (!mcm)
            throw new RegistryModulockerNotFoundError('Modulocker não localizado');
        return mcm;
    }
    static groupOfMcm(idMcm) {
        return `
        SELECT TOP 1 GR.IDGRUPOUSUARIO, GR.DSGRUPOUSUARIO, GR.IDUNIDADELOGICA, GR.IDOWNER
        FROM MLMODULE MDG WITH(NOLOCK)
            JOIN MLUNIDADELOGICA ULG WITH(NOLOCK) ON ( ULG.IDMODULE = MDG.IDMODULE )
            JOIN MLGRUPOUSUARIO GR WITH(NOLOCK) ON ( GR.IDUNIDADELOGICA = ULG.IDUNIDADELOGICA )
        WHERE MDG.IDMCM = ${idMcm}
        ORDER BY ULG.IDUNIDADELOGICA, GR.IDGRUPOUSUARIO`;
    }
    static boxView(box) {
        const parameterId = RegistryQueryService_1.number(box.IDPARAMETRO);
        const flags = (0, box_helper_1.flagsDeIdParametro)(parameterId ?? 1);
        return {
            legacyId: Number(box.IDBOX),
            tag: RegistryQueryService_1.number(box.TAG),
            number: RegistryQueryService_1.number(box.NUMERO),
            row: RegistryQueryService_1.number(box.LINHA),
            column: RegistryQueryService_1.number(box.COLUNA),
            situation: RegistryQueryService_1.number(box.SITUACAO),
            parameter: RegistryQueryService_1.ref(box.IDPARAMETRO, box.DSPARAMETRO),
            handicap: flags.isHandi,
            reserved: flags.isRegularReservable,
            thermal: flags.isThermal,
            size: {
                id: RegistryQueryService_1.number(box.IDTAMANHOBOX),
                name: box.DESCRICAO ?? '',
                height: RegistryQueryService_1.number(box.ALTURA),
                width: RegistryQueryService_1.number(box.LARGURA),
                depth: RegistryQueryService_1.number(box.PROFUNDIDADE),
            },
        };
    }
    static ref(id, name) {
        return id === null || id === undefined ? null : { id: Number(id), name: name ?? '' };
    }
    static number(value) {
        return value === null || value === undefined ? null : Number(value);
    }
};
exports.RegistryQueryService = RegistryQueryService;
RegistryQueryService.MAX_PAGE = 100;
exports.RegistryQueryService = RegistryQueryService = RegistryQueryService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], RegistryQueryService);
//# sourceMappingURL=registry-query.service.js.map