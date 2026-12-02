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
var AppBffSiteDeliveryService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppBffSiteDeliveryService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const app_bff_status_service_1 = require("./app-bff-status.service");
const pickup_password_1 = require("../crypto/pickup-password");
const prazo_de_retirada_1 = require("./prazo-de-retirada");
let AppBffSiteDeliveryService = AppBffSiteDeliveryService_1 = class AppBffSiteDeliveryService {
    constructor(dataSource, status) {
        this.dataSource = dataSource;
        this.status = status;
    }
    async readDeliveries(request) {
        const filter = request?.filter;
        const userId = Number(request?.userId) || 0;
        const parameters = [];
        const user = this.bind(parameters, userId);
        const site = this.bind(parameters, String(request?.siteId ?? ''));
        const states = this.inList(parameters, this.statesOf(filter));
        const modulockers = this.modulockerFilter(parameters, filter);
        const boxSizes = this.boxSizeFilter(parameters, filter);
        const search = this.searchFilter(parameters, filter);
        const scope = userId
            ? `AND ( T.IDUSUARIODEST = ${user} OR CR.IDUSUARIO = ${user} )`
            : '';
        const credentialJoin = userId
            ? `ON ( CR.IDTRANSACAO = T.IDTRANSACAO AND CR.IDUSUARIO = ${user} )`
            : `ON ( CR.IDTRANSACAO = T.IDTRANSACAO )`;
        const order = userId
            ? 'T.STTRANSACAO DESC, MCM.DSMCM ASC, T.DHTRANSACAO ASC, B.TAG ASC'
            : 'MCM.DSMCM ASC, T.STTRANSACAO DESC, T.DHTRANSACAO ASC, U.NMUSUARIO ASC';
        const rows = await this.dataSource.query(`
            SELECT DISTINCT
                T.IDTRANSACAO, T.STTRANSACAO, T.DHTRANSACAO, T.DTSTTRANSACAO, T.DHVALIDITY, L.DHINICIO, T.OBS,
                MCM.IDMCM, MCM.DSMCM, MCM.CAHTAVALIDITYMIN,
                B.TAG BOX, TB.DESCRICAO BOXSIZE,
                U.NMUSUARIO, U.GUID,
                CASE ISNULL(L.QRCODE, '') WHEN '' THEN CR.PSW ELSE T.PSW END PSW,
                CASE ISNULL(L.QRCODE, '') WHEN '' THEN CR.QRCODE ELSE L.QRCODE END QRCODE,
                CPX.COMPLEMENTOS, CPL.COMPLEMENTOS_EM_LINHAS
            FROM MLTRANSACAO T WITH(NOLOCK)
                JOIN MLSTTRANSACAO ST WITH(NOLOCK) ON ( T.STTRANSACAO = ST.IDSTTRANSACAO )
                JOIN MLLOCACAO L WITH(NOLOCK) ON ( T.IDTRANSACAO = L.IDTRANSACAO )
                JOIN MLBOX B WITH(NOLOCK) ON ( B.IDBOX = L.IDBOX )
                JOIN MLTAMANHOBOX TB WITH(NOLOCK) ON ( B.IDTAMANHOBOX = TB.IDTAMANHOBOX )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( B.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE M WITH(NOLOCK) ON ( UL.IDMODULE = M.IDMODULE )
                JOIN MLMCM MCM WITH(NOLOCK) ON ( MCM.IDMCM = M.IDMCM )
                JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = MCM.IDINSTALL )
                JOIN MLUSUARIO U WITH(NOLOCK) ON ( T.IDUSUARIODEST = U.IDUSUARIO )
                LEFT JOIN MLCREDENCIAL CR WITH(NOLOCK) ${credentialJoin}
                OUTER APPLY (
                    SELECT STUFF((
                        SELECT ' ' + X.PARTE
                        FROM (
                            SELECT DISTINCT
                                CP.ORDEM,
                                UPPER(TC.DSCOMPLEMENTO) + ' ' + UPPER(CP.VLCOMPLEMENTO) PARTE
                            FROM MLUSUARIO_MLENDERECO UE WITH(NOLOCK)
                                JOIN MLCOMPLEMENTO CP WITH(NOLOCK)
                                    ON ( CP.IDENDERECO = UE.IDENDERECO )
                                JOIN MLTIPOCOMPLEMENTO TC WITH(NOLOCK)
                                    ON ( TC.IDTIPOCOMPLEMENTO = CP.IDTIPOCOMPLEMENTO )
                            WHERE UE.IDUSUARIO = U.IDUSUARIO AND UE.IDMCM = M.IDMCM
                        ) X
                        ORDER BY X.ORDEM
                        FOR XML PATH(''), TYPE
                    ).value('.', 'NVARCHAR(MAX)'), 1, 1, '') COMPLEMENTOS
                ) CPX
                OUTER APPLY (
                    SELECT STUFF((
                        SELECT CHAR(13) + CHAR(10) + X.PARTE
                        FROM (
                            SELECT DISTINCT
                                CP.ORDEM,
                                UPPER(TC.DSCOMPLEMENTO) + ' : ' + UPPER(CP.VLCOMPLEMENTO) PARTE
                            FROM MLUSUARIO_MLENDERECO UE WITH(NOLOCK)
                                JOIN MLCOMPLEMENTO CP WITH(NOLOCK)
                                    ON ( CP.IDENDERECO = UE.IDENDERECO )
                                JOIN MLTIPOCOMPLEMENTO TC WITH(NOLOCK)
                                    ON ( TC.IDTIPOCOMPLEMENTO = CP.IDTIPOCOMPLEMENTO )
                            WHERE UE.IDUSUARIO = U.IDUSUARIO AND UE.IDMCM = M.IDMCM
                        ) X
                        ORDER BY X.ORDEM
                        FOR XML PATH(''), TYPE
                    ).value('.', 'NVARCHAR(MAX)'), 1, 2, '') COMPLEMENTOS_EM_LINHAS
                ) CPL
            WHERE I.IDSITE = ${site}
              AND T.STTRANSACAO IN (${states})
              AND ( L.DHFIM IS NULL OR T.STTRANSACAO NOT IN (${AppBffSiteDeliveryService_1.OCUPAM_A_CAIXA.join(', ')}) )
              AND EXISTS (
                    SELECT 1 FROM MLUSUARIO_MLENDERECO UE WITH(NOLOCK)
                        JOIN MLCOMPLEMENTO CP WITH(NOLOCK) ON ( CP.IDENDERECO = UE.IDENDERECO )
                    WHERE UE.IDUSUARIO = U.IDUSUARIO AND UE.IDMCM = M.IDMCM
              )
              ${scope}
              ${modulockers}
              ${boxSizes}
              ${search}
            ORDER BY ${order}
        `, parameters);
        const appVersion = await this.status.appVersionOf(request?.requesterId);
        return this.oneRowPerDelivery(rows ?? [])
            .filter((row) => !request?.skipWithoutPassword || String(row.PSW ?? '') !== '')
            .map((row) => this.toDelivery(row, appVersion, request?.complementStyle));
    }
    oneRowPerDelivery(rows) {
        const seen = new Set();
        return rows.filter((row) => {
            const id = String(row.IDTRANSACAO);
            if (seen.has(id))
                return false;
            seen.add(id);
            return true;
        });
    }
    toDelivery(row, appVersion, complementStyle) {
        return {
            id: String(row.IDTRANSACAO),
            ticket: String(row.QRCODE ?? ''),
            password: (0, pickup_password_1.senhaParaOAparelho)(String(row.PSW ?? ''), String(row.GUID ?? '')),
            modulockerId: String(row.IDMCM ?? ''),
            modulockerDescription: String(row.DSMCM ?? ''),
            box: String(row.BOX ?? ''),
            boxSize: String(row.BOXSIZE ?? ''),
            status: this.status.translate(row.STTRANSACAO, appVersion),
            kind: '1',
            complements: String((complementStyle === 'labelled-lines' ? row.COMPLEMENTOS_EM_LINHAS : row.COMPLEMENTOS) ?? ''),
            usedBy: '',
            notes: String(row.OBS ?? ''),
            recipientName: String(row.NMUSUARIO ?? ''),
            recipientDeviceKey: String(row.GUID ?? ''),
            createdAt: this.toIso(row.DHINICIO),
            updatedAt: this.toIso(row.DTSTTRANSACAO),
            expiresAt: (0, prazo_de_retirada_1.prazoDeRetirada)(row.DHVALIDITY, row.DHTRANSACAO, Number(row.CAHTAVALIDITYMIN ?? 0)),
        };
    }
    statesOf(filter) {
        const chosen = (filter?.status ?? [])
            .map((state) => Number(state))
            .filter((state) => Number.isInteger(state));
        return chosen.length ? chosen : AppBffSiteDeliveryService_1.DEFAULT_STATES;
    }
    modulockerFilter(parameters, filter) {
        const ids = (filter?.modulockerIds ?? [])
            .map((id) => Number(id))
            .filter((id) => Number.isInteger(id) && id > 0);
        if (!ids.length)
            return '';
        return `AND MCM.IDMCM IN (${this.inList(parameters, ids)})`;
    }
    boxSizeFilter(parameters, filter) {
        const sizes = (filter?.boxSizes ?? [])
            .map((size) => String(size ?? '').trim())
            .filter((size) => size.length > 0);
        if (!sizes.length)
            return '';
        return `AND TB.DESCRICAO IN (${this.inList(parameters, sizes)})`;
    }
    searchFilter(parameters, filter) {
        const search = String(filter?.search ?? '').trim();
        if (!search)
            return '';
        const like = this.bind(parameters, `%${search}%`);
        const prefix = this.bind(parameters, `${search}%`);
        const conditions = [
            `U.NMUSUARIO LIKE ${like}`,
            `EXISTS (
                SELECT 1 FROM MLUSUARIO_MLENDERECO UE WITH(NOLOCK)
                    JOIN MLCOMPLEMENTO CP WITH(NOLOCK) ON ( CP.IDENDERECO = UE.IDENDERECO )
                WHERE UE.IDUSUARIO = U.IDUSUARIO AND UE.IDMCM = M.IDMCM
                  AND CP.VLCOMPLEMENTO LIKE ${like}
            )`,
            `T.OBS LIKE ${like}`,
        ];
        const asNumber = Number(search);
        if (Number.isInteger(asNumber)) {
            conditions.push(`CONVERT(VARCHAR(20), T.IDTRANSACAO) LIKE ${prefix}`);
            conditions.push(`B.TAG = ${this.bind(parameters, asNumber)}`);
        }
        return `AND ( ${conditions.join(' OR ')} )`;
    }
    inList(parameters, values) {
        return values.map((value) => this.bind(parameters, value)).join(', ');
    }
    bind(parameters, value) {
        parameters.push(value);
        return `@${parameters.length - 1}`;
    }
    toIso(value) {
        return value ? new Date(value).toISOString() : '';
    }
};
exports.AppBffSiteDeliveryService = AppBffSiteDeliveryService;
AppBffSiteDeliveryService.DEFAULT_STATES = [0, 4, 8, 14, 15, 16];
AppBffSiteDeliveryService.OCUPAM_A_CAIXA = [0, 4, 14];
exports.AppBffSiteDeliveryService = AppBffSiteDeliveryService = AppBffSiteDeliveryService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        app_bff_status_service_1.AppBffStatusService])
], AppBffSiteDeliveryService);
//# sourceMappingURL=app-bff-site-delivery.service.js.map