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
var AppBffDeliveryStatusService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppBffDeliveryStatusService = exports.DeliveryStatusEmptyRequestError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const app_bff_status_service_1 = require("./app-bff-status.service");
class DeliveryStatusEmptyRequestError extends Error {
}
exports.DeliveryStatusEmptyRequestError = DeliveryStatusEmptyRequestError;
let AppBffDeliveryStatusService = AppBffDeliveryStatusService_1 = class AppBffDeliveryStatusService {
    constructor(dataSource, status) {
        this.dataSource = dataSource;
        this.status = status;
    }
    async readStatus(request) {
        const ids = (request?.deliveryIds ?? [])
            .map((id) => Number(id))
            .filter((id) => Number.isInteger(id) && id > 0)
            .slice(0, AppBffDeliveryStatusService_1.MAX_IDS);
        if (!ids.length)
            throw new DeliveryStatusEmptyRequestError('Nenhuma entrega informada');
        const parameters = ids.map((_, index) => `@${index}`).join(', ');
        const rows = await this.dataSource.query(`
            SELECT T.IDTRANSACAO, T.STTRANSACAO, U.NMUSUARIO
            FROM MLTRANSACAO T WITH(NOLOCK)
                JOIN MLUSUARIO U WITH(NOLOCK) ON ( T.IDUSUARIODEST = U.IDUSUARIO )
            WHERE T.IDTRANSACAO IN (${parameters})
        `, ids);
        const appVersion = await this.status.appVersionOf(request.requesterId);
        return (rows ?? []).map((row) => ({
            id: String(row.IDTRANSACAO),
            status: this.status.translate(row.STTRANSACAO, appVersion),
            usedBy: String(row.NMUSUARIO ?? ''),
        }));
    }
};
exports.AppBffDeliveryStatusService = AppBffDeliveryStatusService;
AppBffDeliveryStatusService.MAX_IDS = 500;
exports.AppBffDeliveryStatusService = AppBffDeliveryStatusService = AppBffDeliveryStatusService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        app_bff_status_service_1.AppBffStatusService])
], AppBffDeliveryStatusService);
//# sourceMappingURL=app-bff-delivery-status.service.js.map