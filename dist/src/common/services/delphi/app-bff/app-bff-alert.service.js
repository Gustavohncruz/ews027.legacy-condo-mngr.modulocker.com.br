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
var AppBffAlertService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppBffAlertService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
let AppBffAlertService = AppBffAlertService_1 = class AppBffAlertService {
    constructor(dataSource) {
        this.dataSource = dataSource;
        this.logger = new common_1.Logger(AppBffAlertService_1.name);
    }
    async readAlerts(request) {
        const userId = Number(request.userId);
        await this.markAppActive(userId);
        const rows = await this.dataSource.query(`
            SELECT T.IDPUSHNOTIFICATION, T.IDUSUARIO, T.PUSHGUID, T.PUSHSTRING
            FROM MLPUSHNOTIFICATION T
            WHERE T.IDUSUARIO = @0
              AND ISNULL(T.READNOTIF, 0) < 1
              AND T.ISALERT = 1
        `, [userId]);
        const alerts = (rows ?? [])
            .map((row) => this.toAlert(row))
            .filter((alert) => alert !== null);
        await this.markAsRead(rows ?? []);
        return alerts;
    }
    async markAppActive(userId) {
        try {
            await this.dataSource.query(`
                UPDATE MLUSUARIO SET IDSTAPP = @1, IDUSUARIOREST = @0, IDREST = 2
                WHERE IDUSUARIO = @0 AND IDSTAPP <> @1
            `, [userId, AppBffAlertService_1.APP_ACTIVE]);
        }
        catch (error) {
            this.logger.warn(`Nao marcou o app como ativo para ${userId}: ${error}`);
        }
    }
    async markAsRead(rows) {
        if (!rows.length)
            return;
        const ids = rows.map((row) => Number(row.IDPUSHNOTIFICATION));
        try {
            await this.dataSource.query(`
                UPDATE MLPUSHNOTIFICATION SET READNOTIF = 1
                WHERE IDPUSHNOTIFICATION IN (${ids.map((_, i) => `@${i}`).join(', ')})
            `, ids);
        }
        catch (error) {
            this.logger.error(`Nao marcou alertas como lidos: ${error}`);
        }
    }
    toAlert(row) {
        const payload = this.parse(row.PUSHSTRING);
        if (!payload) {
            this.logger.warn(`Alerta ${row.IDPUSHNOTIFICATION} com payload ilegivel`);
            return null;
        }
        const data = payload.data?.date ? payload.data : payload.message?.data ?? payload.data;
        if (!data)
            return null;
        return {
            id: String(data.notificationId ?? row.PUSHGUID ?? ''),
            ref: String(row.IDPUSHNOTIFICATION ?? ''),
            kind: String(data.credentialType ?? ''),
            title: String(data.title ?? ''),
            body: String(data.body ?? ''),
            deliveryId: String(data.transactionId ?? ''),
            modulockerDescription: String(data.locker ?? ''),
            box: String(data.box ?? ''),
            date: String(data.date ?? ''),
            createdAt: String(data.createdAt ?? data.date ?? ''),
        };
    }
    parse(pushString) {
        try {
            return pushString ? JSON.parse(String(pushString)) : null;
        }
        catch {
            return null;
        }
    }
};
exports.AppBffAlertService = AppBffAlertService;
AppBffAlertService.APP_ACTIVE = 2;
exports.AppBffAlertService = AppBffAlertService = AppBffAlertService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], AppBffAlertService);
//# sourceMappingURL=app-bff-alert.service.js.map