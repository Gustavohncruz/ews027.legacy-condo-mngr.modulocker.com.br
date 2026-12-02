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
exports.LegacyInspectionController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const endpoint_name_1 = require("../../constants/endpoint-name");
const jwt_auth_guard_1 = require("../../../components/ec011.services-auth.modulocker.com.br/guards/jwt-auth.guard");
const has_profile_decorator_1 = require("../../../components/ec011.services-auth.modulocker.com.br/decorator/has-profile.decorator");
const get_auth_user_decorator_1 = require("../../../components/ec011.services-auth.modulocker.com.br/decorator/get-auth-user.decorator");
const account_types_enum_1 = require("../../../components/ec010.types.modulocker.com.br/account/account-types.enum");
const ec022_audit_log_modulocker_com_br_1 = require("../../../components/ec022.audit-log.modulocker.com.br");
const legacy_inspection_service_1 = require("../../services/delphi/legacy-inspection/legacy-inspection.service");
const app_bff_admin_ticket_service_1 = require("../../services/delphi/app-bff/app-bff-admin-ticket.service");
const legacy_inspection_dto_1 = require("./types/legacy-inspection.dto");
const INSPECTION_PROFILES = {
    profiles: [account_types_enum_1.AccountTypesNames.backoffice, account_types_enum_1.AccountTypesNames.condomanager],
    message: 'Acesso restrito ao backoffice e à gestão de condomínio',
};
var InspectionOpenDestination;
(function (InspectionOpenDestination) {
    InspectionOpenDestination["qrcode"] = "QR";
    InspectionOpenDestination["whatsapp"] = "WhatsApp";
})(InspectionOpenDestination || (InspectionOpenDestination = {}));
const describeInspectionOpenAudit = (destination) => (req) => {
    const dto = req?.body ?? {};
    const recipient = destination === InspectionOpenDestination.whatsapp ? ` ${dto.name} (${dto.phone})` : '';
    const inspector = dto.guest != null
        ? `externo ${dto.guest.name} (${dto.guest.phone})`
        : `usuário ${dto.userId}`;
    return `Abertura para inspeção no legado: modulocker ${dto.serialNumber} box ${dto.tag} | ${inspector}`
        + ` | validade ${dto.expiresIntervalHours}h | destino ${destination}${recipient}`;
};
let LegacyInspectionController = class LegacyInspectionController {
    constructor(inspection) {
        this.inspection = inspection;
    }
    scopeOf(user) {
        return user.accountType === account_types_enum_1.AccountTypes.condomanager
            ? (user.condoIds ?? [])
            : undefined;
    }
    async handleInspectionOpen(user, body) {
        return this.guard(async () => this.inspection.open(body, user.id, this.scopeOf(user)));
    }
    async handleInspectionOpenWhatsapp(user, body) {
        return this.guard(async () => this.inspection.openByWhatsapp(body, body, user.id, this.scopeOf(user)));
    }
    async guard(operation) {
        try {
            return await operation();
        }
        catch (error) {
            if (error instanceof legacy_inspection_service_1.LegacyInspectionNotFoundError)
                throw new common_1.HttpException(error.message, 404);
            if (error instanceof app_bff_admin_ticket_service_1.AdminTicketMcmError)
                throw new common_1.HttpException(error.message, 422);
            if (error instanceof common_1.HttpException)
                throw error;
            throw new common_1.HttpException(error instanceof Error ? error.message : 'Erro ao executar a operação', 500);
        }
    }
};
exports.LegacyInspectionController = LegacyInspectionController;
__decorate([
    (0, common_1.Post)('inspection-open'),
    (0, swagger_1.ApiOperation)({
        summary: "Abrir box para inspeção",
        description: "Emite o QR Code de abertura de box vazio para inspeção.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(INSPECTION_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.ACTION,
        entity: 'LegacyInspectionTicket',
        entityIdFrom: 'body.serialNumber',
        description: describeInspectionOpenAudit(InspectionOpenDestination.qrcode),
        captureResponse: false,
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, legacy_inspection_dto_1.LegacyInspectionOpenDto]),
    __metadata("design:returntype", Promise)
], LegacyInspectionController.prototype, "handleInspectionOpen", null);
__decorate([
    (0, common_1.Post)('inspection-open/whatsapp'),
    (0, swagger_1.ApiOperation)({
        summary: "Enviar o QR de inspeção por WhatsApp",
        description: "Envia ao destinatário o QR Code de abertura de box para inspeção.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(INSPECTION_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.ACTION,
        entity: 'LegacyInspectionTicket',
        entityIdFrom: 'body.serialNumber',
        description: describeInspectionOpenAudit(InspectionOpenDestination.whatsapp),
        captureResponse: false,
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, legacy_inspection_dto_1.LegacyInspectionOpenWhatsappDto]),
    __metadata("design:returntype", Promise)
], LegacyInspectionController.prototype, "handleInspectionOpenWhatsapp", null);
exports.LegacyInspectionController = LegacyInspectionController = __decorate([
    (0, swagger_1.ApiTags)("Inspeção no legado"),
    (0, common_1.Controller)({ path: endpoint_name_1.EndpointName.legacyInspection, version: '1' }),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [legacy_inspection_service_1.LegacyInspectionService])
], LegacyInspectionController);
//# sourceMappingURL=legacy-inspection.controller.js.map