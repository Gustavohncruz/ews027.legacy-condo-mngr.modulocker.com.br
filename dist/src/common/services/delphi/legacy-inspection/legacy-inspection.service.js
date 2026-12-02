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
var LegacyInspectionService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LegacyInspectionService = exports.LegacyInspectionNotFoundError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const app_bff_admin_ticket_service_1 = require("../app-bff/app-bff-admin-ticket.service");
const wpp_message_service_1 = require("../../../../components/ec016.message.bus.modulocker.com.br/wpp-message/wpp-message.service");
class LegacyInspectionNotFoundError extends Error {
}
exports.LegacyInspectionNotFoundError = LegacyInspectionNotFoundError;
let LegacyInspectionService = LegacyInspectionService_1 = class LegacyInspectionService {
    constructor(dataSource, ticketService, wpp) {
        this.dataSource = dataSource;
        this.ticketService = ticketService;
        this.wpp = wpp;
        this.logger = new common_1.Logger(LegacyInspectionService_1.name);
    }
    async open(request, adminId, scopedCondoIds) {
        const idMcm = await this.mcmOf(request.serialNumber, scopedCondoIds);
        const generated = await this.ticketService.inspectionOpenFromPlatform(idMcm, adminId, request.tag, request.expiresIntervalHours);
        return {
            ticket: generated.ticket,
            serialNumber: generated.serialNumber,
            expiresAt: generated.expiresAt.toISOString(),
        };
    }
    async openByWhatsapp(request, recipient, adminId, scopedCondoIds) {
        const generated = await this.open(request, adminId, scopedCondoIds);
        const response = await this.wpp.sendDevTechnicianQrcode({
            to: recipient.phone,
            qrcode: generated.ticket,
            serialNumber: generated.serialNumber,
            description: `Inspeção: abrir box ${request.tag} | validade ${request.expiresIntervalHours}h`,
        });
        if (!response?.success)
            throw new Error('Falha ao enviar o QR code por WhatsApp');
        this.logger.log(`QR de inspeção do modulocker ${generated.serialNumber} enviado por WhatsApp`);
        return { serialNumber: generated.serialNumber, expiresAt: generated.expiresAt };
    }
    async mcmOf(serialNumber, scopedCondoIds) {
        if (scopedCondoIds?.length === 0)
            throw new LegacyInspectionNotFoundError('Modulocker não localizado');
        const params = [serialNumber];
        const scope = scopedCondoIds
            ? `AND I.UUIDINSTALL IN (${scopedCondoIds.map((id) => `TRY_CONVERT(uniqueidentifier, @${params.push(id) - 1})`).join(', ')})`
            : '';
        const [row] = await this.dataSource.query(`
            SELECT TOP 1 M.IDMCM
            FROM MLMCM M WITH(NOLOCK)
                JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = M.IDINSTALL )
            WHERE M.SNMCM = @0 ${scope}
        `, params) ?? [];
        if (!row)
            throw new LegacyInspectionNotFoundError('Modulocker não localizado');
        return Number(row.IDMCM);
    }
};
exports.LegacyInspectionService = LegacyInspectionService;
exports.LegacyInspectionService = LegacyInspectionService = LegacyInspectionService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        app_bff_admin_ticket_service_1.AppBffAdminTicketService,
        wpp_message_service_1.BusWppMessageService])
], LegacyInspectionService);
//# sourceMappingURL=legacy-inspection.service.js.map