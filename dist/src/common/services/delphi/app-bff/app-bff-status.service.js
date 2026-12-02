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
var AppBffStatusService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppBffStatusService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
let AppBffStatusService = AppBffStatusService_1 = class AppBffStatusService {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async appVersionOf(requesterId) {
        const id = Number(requesterId);
        if (!id)
            return '';
        const rows = await this.dataSource.query(`
            SELECT ISNULL(APPVERSION, '0') APPVERSION FROM MLUSUARIO WHERE IDUSUARIO = @0
        `, [id]);
        return String(rows?.[0]?.APPVERSION ?? '');
    }
    translate(status, appVersion) {
        const current = String(status ?? '');
        if (current !== AppBffStatusService_1.RENEW_REQUESTED)
            return current;
        if (!appVersion)
            return current;
        return appVersion < AppBffStatusService_1.FIRST_VERSION_WITH_RENEW
            ? AppBffStatusService_1.RENEW_FALLBACK
            : current;
    }
};
exports.AppBffStatusService = AppBffStatusService;
AppBffStatusService.RENEW_REQUESTED = '14';
AppBffStatusService.RENEW_FALLBACK = '4';
AppBffStatusService.FIRST_VERSION_WITH_RENEW = '2.2.0';
exports.AppBffStatusService = AppBffStatusService = AppBffStatusService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], AppBffStatusService);
//# sourceMappingURL=app-bff-status.service.js.map