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
var AppBffDeliveryService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppBffDeliveryService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const app_bff_status_service_1 = require("./app-bff-status.service");
const pickup_password_1 = require("../crypto/pickup-password");
const prazo_de_retirada_1 = require("./prazo-de-retirada");
let AppBffDeliveryService = AppBffDeliveryService_1 = class AppBffDeliveryService {
    constructor(dataSource, status) {
        this.dataSource = dataSource;
        this.status = status;
        this.logger = new common_1.Logger(AppBffDeliveryService_1.name);
    }
    async readDeliveries(request) {
        const userId = Number(request.userId);
        const rows = await this.dataSource.query(`
            SELECT
                T.IDTRANSACAO, MCM.DSMCM, B.TAG BOX, T.DHTRANSACAO, T.DTSTTRANSACAO,
                T.STTRANSACAO, T.ENTREGADOR, T.DELIVERYMODE, MCM.CAHTAVALIDITYMIN, T.DHVALIDITY, T.OBS,
                CR.PSW CRPSW, CR.QRCODE CRQRCODE, L.QRCODE, T.PSW,
                USER_CR.GUID DEVICEKEY,
                USER_CR.NMUSUARIO CRNOME, I.DSINSTALL, ISNULL(P.VALOR, '0') NEWAPP
            FROM MLTRANSACAO T WITH(NOLOCK)
                JOIN MLLOCACAO L WITH(NOLOCK) ON ( T.IDTRANSACAO = L.IDTRANSACAO )
                JOIN MLBOX B WITH(NOLOCK) ON ( B.IDBOX = L.IDBOX )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( B.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE M WITH(NOLOCK) ON ( UL.IDMODULE = M.IDMODULE )
                JOIN MLMCM MCM WITH(NOLOCK) ON ( MCM.IDMCM = M.IDMCM )
                LEFT JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = MCM.IDINSTALL )
                LEFT JOIN MLMCMPARAMETER P WITH(NOLOCK)
                    ON ( P.IDMCM = MCM.IDMCM AND P.CHAVE = 'NEW APP' )
                LEFT JOIN MLCREDENCIAL CR WITH(NOLOCK) ON ( CR.IDTRANSACAO = T.IDTRANSACAO )
                LEFT JOIN MLUSUARIO USER_CR WITH(NOLOCK) ON ( CR.IDUSUARIO = USER_CR.IDUSUARIO )
            WHERE CR.IDUSUARIO = @0
              AND ( T.ENTREGADOR = 1 OR T.DELIVERYMODE = 1 )
              AND T.STTRANSACAO IN (${AppBffDeliveryService_1.OPEN_STATES.join(', ')})

            UNION ALL

            SELECT
                T.IDTRANSACAO, MCM.DSMCM, B.TAG BOX, T.DHTRANSACAO, T.DTSTTRANSACAO,
                T.STTRANSACAO, T.ENTREGADOR, T.DELIVERYMODE, MCM.CAHTAVALIDITYMIN, T.DHVALIDITY, T.OBS,
                NULL CRPSW, NULL CRQRCODE, L.QRCODE, T.PSW,
                U.GUID DEVICEKEY,
                NULL CRNOME, I.DSINSTALL, ISNULL(P.VALOR, '0') NEWAPP
            FROM MLTRANSACAO T WITH(NOLOCK)
                JOIN MLLOCACAO L WITH(NOLOCK) ON ( T.IDTRANSACAO = L.IDTRANSACAO )
                JOIN MLBOX B WITH(NOLOCK) ON ( B.IDBOX = L.IDBOX )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( B.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE M WITH(NOLOCK) ON ( UL.IDMODULE = M.IDMODULE )
                JOIN MLMCM MCM WITH(NOLOCK) ON ( MCM.IDMCM = M.IDMCM )
                LEFT JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = MCM.IDINSTALL )
                LEFT JOIN MLMCMPARAMETER P WITH(NOLOCK)
                    ON ( P.IDMCM = MCM.IDMCM AND P.CHAVE = 'NEW APP' )
                LEFT JOIN MLUSUARIO U WITH(NOLOCK) ON ( U.IDUSUARIO = T.IDUSUARIODEST )
            WHERE T.IDUSUARIODEST = @0
              AND ( ISNULL(T.ENTREGADOR, 0) = 0 OR T.ENTREGADOR = 2 )
              AND T.STTRANSACAO IN (${AppBffDeliveryService_1.OPEN_STATES.join(', ')})
              AND T.IDTRANSACAO NOT IN (
                    SELECT C.IDTRANSACAO FROM MLCREDENCIAL C WITH(NOLOCK)
                    WHERE C.IDTRANSACAO = T.IDTRANSACAO
              )
        `, [userId]);
        const appVersion = await this.status.appVersionOf(request.requesterId);
        return (rows ?? []).map((row) => this.toDelivery(row, appVersion));
    }
    toDelivery(row, appVersion) {
        const isCredential = Number(row.ENTREGADOR ?? 0) === 1 || Number(row.DELIVERYMODE ?? 0) === 1;
        return {
            id: String(row.IDTRANSACAO),
            ticket: String((isCredential ? row.CRQRCODE : row.QRCODE) ?? ''),
            password: (0, pickup_password_1.senhaParaOAparelho)(String((isCredential ? row.CRPSW : row.PSW) ?? ''), String(row.DEVICEKEY ?? '')),
            modulockerDescription: this.modulockerDescription(row),
            box: String(row.BOX ?? ''),
            boxSize: '',
            status: this.status.translate(row.STTRANSACAO, appVersion),
            kind: Number(row.ENTREGADOR ?? 0) === 1 ? '4' : '1',
            complements: '',
            usedBy: String(row.CRNOME ?? ''),
            notes: String(row.OBS ?? ''),
            createdAt: this.toIso(row.DHTRANSACAO),
            updatedAt: this.toIso(row.DTSTTRANSACAO),
            expiresAt: (0, prazo_de_retirada_1.prazoDeRetirada)(row.DHVALIDITY, row.DHTRANSACAO, Number(row.CAHTAVALIDITYMIN ?? 0)),
        };
    }
    modulockerDescription(row) {
        const name = String(row.DSMCM ?? '');
        const site = String(row.DSINSTALL ?? '');
        if (!site)
            return name;
        return name ? `${site} - ${name}` : site;
    }
    toIso(value) {
        return value ? new Date(value).toISOString() : '';
    }
};
exports.AppBffDeliveryService = AppBffDeliveryService;
AppBffDeliveryService.OPEN_STATES = [0, 4, 5, 8, 12, 13];
exports.AppBffDeliveryService = AppBffDeliveryService = AppBffDeliveryService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        app_bff_status_service_1.AppBffStatusService])
], AppBffDeliveryService);
//# sourceMappingURL=app-bff-delivery.service.js.map