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
exports.LegacyDeliveryController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const endpoint_name_1 = require("../../constants/endpoint-name");
const jwt_auth_guard_1 = require("../../../components/ec011.services-auth.modulocker.com.br/guards/jwt-auth.guard");
const has_profile_decorator_1 = require("../../../components/ec011.services-auth.modulocker.com.br/decorator/has-profile.decorator");
const get_auth_user_decorator_1 = require("../../../components/ec011.services-auth.modulocker.com.br/decorator/get-auth-user.decorator");
const account_types_enum_1 = require("../../../components/ec010.types.modulocker.com.br/account/account-types.enum");
const ec022_audit_log_modulocker_com_br_1 = require("../../../components/ec022.audit-log.modulocker.com.br");
const legacy_filter_1 = require("../../services/delphi/legacy-filter/legacy-filter");
const legacy_delivery_query_service_1 = require("../../services/delphi/legacy-delivery/legacy-delivery-query.service");
const legacy_delivery_actions_service_1 = require("../../services/delphi/legacy-delivery/legacy-delivery-actions.service");
const app_bff_delivery_cancel_service_1 = require("../../services/delphi/app-bff/app-bff-delivery-cancel.service");
const app_bff_delivery_renew_service_1 = require("../../services/delphi/app-bff/app-bff-delivery-renew.service");
const app_bff_admin_ticket_service_1 = require("../../services/delphi/app-bff/app-bff-admin-ticket.service");
const legacy_delivery_search_dto_1 = require("./types/legacy-delivery-search.dto");
const normalizeBox_dto_1 = require("./types/normalizeBox.dto");
const DELIVERY_PROFILES = {
    profiles: [account_types_enum_1.AccountTypesNames.backoffice, account_types_enum_1.AccountTypesNames.condomanager],
    message: 'Acesso restrito ao backoffice e à gestão de condomínio',
};
let LegacyDeliveryController = class LegacyDeliveryController {
    constructor(query, actions) {
        this.query = query;
        this.actions = actions;
    }
    scopeOf(user) {
        return user.accountType === account_types_enum_1.AccountTypes.condomanager
            ? (user.condoIds ?? [])
            : undefined;
    }
    operatorOf(user) {
        return { id: user.id, name: user.name };
    }
    async handleFilters() {
        return this.guard(async () => this.query.describeFilters());
    }
    async handleSearch(user, body) {
        return this.guard(async () => this.query.search(body, this.scopeOf(user)));
    }
    async handleDetails(user, id) {
        return this.guard(async () => this.query.findDetailed(id, this.scopeOf(user)));
    }
    async handleCancel(user, id) {
        return this.guard(async () => ({
            results: [await this.actions.cancel(id, this.operatorOf(user), this.scopeOf(user))],
        }));
    }
    async normalizeBox(snmcm, body) {
        return this.guard(async () => this.actions.normalizeBox(snmcm, body));
    }
    async handleRenew(user, id, body) {
        return this.guard(async () => ({
            results: [await this.actions.renew(id, this.operatorOf(user), this.scopeOf(user), body?.notes)],
        }));
    }
    async handleCollect(user, id) {
        return this.guard(async () => this.actions.collect(id, this.operatorOf(user), this.scopeOf(user)));
    }
    async handleAppend(user, id) {
        return this.guard(async () => this.actions.append(id, this.operatorOf(user), this.scopeOf(user)));
    }
    async handlePickupExtended(user, id) {
        return this.guard(async () => this.actions.pickupExtended(id, this.scopeOf(user)));
    }
    async handlePickupExtendedWhatsapp(user, id, body) {
        return this.guard(async () => this.actions.pickupExtendedByWhatsapp(id, body, this.scopeOf(user)));
    }
    async guard(operation) {
        try {
            return await operation();
        }
        catch (error) {
            if (error instanceof legacy_filter_1.LegacyFilterError)
                throw new common_1.HttpException(error.message, 400);
            if (error instanceof legacy_delivery_query_service_1.LegacyDeliveryNotFoundError
                || error instanceof app_bff_delivery_renew_service_1.DeliveryNotFoundError)
                throw new common_1.HttpException(error.message, 404);
            if (error instanceof app_bff_delivery_renew_service_1.DeliveryNotRenewableError)
                throw new common_1.HttpException(error.message, 409);
            if (error instanceof legacy_delivery_actions_service_1.LegacyDeliveryWithoutBoxError
                || error instanceof app_bff_admin_ticket_service_1.AdminTicketBoxError)
                throw new common_1.HttpException(error.message, 409);
            if (error instanceof app_bff_delivery_cancel_service_1.BoxNotReleasedError)
                throw new common_1.HttpException(error.message, 502);
            if (error instanceof app_bff_delivery_cancel_service_1.CancelNotAllowedError
                || error instanceof legacy_delivery_actions_service_1.LegacyDeliveryNotPickableError
                || error instanceof app_bff_admin_ticket_service_1.AdminTicketDeniedError
                || error instanceof app_bff_admin_ticket_service_1.AdminTicketMcmError)
                throw new common_1.HttpException(error.message, 422);
            if (error instanceof common_1.HttpException)
                throw error;
            throw new common_1.HttpException(error instanceof Error ? error.message : 'Erro ao executar a operação', 500);
        }
    }
};
exports.LegacyDeliveryController = LegacyDeliveryController;
__decorate([
    (0, common_1.Get)('filters'),
    (0, swagger_1.ApiOperation)({
        summary: "Filtros da listagem",
        description: "Atributos, operadores e ordenações que a busca aceita.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(DELIVERY_PROFILES),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], LegacyDeliveryController.prototype, "handleFilters", null);
__decorate([
    (0, common_1.Post)('search'),
    (0, swagger_1.ApiOperation)({
        summary: "Buscar encomendas",
        description: "Busca por texto, filtro por atributo, ordenação e paginação.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(DELIVERY_PROFILES),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, legacy_delivery_search_dto_1.LegacyDeliverySearchDto]),
    __metadata("design:returntype", Promise)
], LegacyDeliveryController.prototype, "handleSearch", null);
__decorate([
    (0, common_1.Get)('details/:id'),
    (0, swagger_1.ApiOperation)({
        summary: "Detalhe da encomenda",
        description: "A encomenda com a trilha de estados do legado.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(DELIVERY_PROFILES),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], LegacyDeliveryController.prototype, "handleDetails", null);
__decorate([
    (0, common_1.Post)('action/:id/cancel'),
    (0, swagger_1.ApiOperation)({
        summary: "Cancelar encomenda",
        description: "Libera a caixa no equipamento e aborta a encomenda no legado.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(DELIVERY_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.ACTION,
        entity: 'LegacyDelivery',
        description: (req) => `Cancela a encomenda ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
        captureResponse: true,
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], LegacyDeliveryController.prototype, "handleCancel", null);
__decorate([
    (0, common_1.Post)('action/mcm/:snmcm/normalize-box'),
    (0, swagger_1.ApiOperation)({
        summary: "Normalizar boxes do equipamento",
        description: "Enfileira o comando 7 e encerra locações e transações abertas para os boxes informados ou todos do MCM.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(DELIVERY_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.ACTION,
        entity: 'LegacyDelivery',
        description: (req) => `Normaliza boxes do equipamento ${req?.params?.snmcm} no legado`,
        entityIdFrom: 'params.snmcm',
        captureResponse: true,
    }),
    __param(0, (0, common_1.Param)('snmcm')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, normalizeBox_dto_1.NormalizeBoxesDto]),
    __metadata("design:returntype", Promise)
], LegacyDeliveryController.prototype, "normalizeBox", null);
__decorate([
    (0, common_1.Post)('action/:id/renew'),
    (0, swagger_1.ApiOperation)({
        summary: "Renovar o prazo",
        description: "Enfileira a renovação no legado; quem efetiva é o serviço de fila do Delphi.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(DELIVERY_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.ACTION,
        entity: 'LegacyDelivery',
        description: (req) => `Renova o prazo da encomenda ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
        captureResponse: true,
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, legacy_delivery_search_dto_1.LegacyDeliveryActionDto]),
    __metadata("design:returntype", Promise)
], LegacyDeliveryController.prototype, "handleRenew", null);
__decorate([
    (0, common_1.Post)('action/:id/collect'),
    (0, swagger_1.ApiOperation)({
        summary: "Coletar encomenda",
        description: "Emite o QR Code de coleta para o gestor apresentar ao armário.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(DELIVERY_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.ACTION,
        entity: 'LegacyDelivery',
        description: (req) => `Libera a coleta da encomenda ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
        captureResponse: true,
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], LegacyDeliveryController.prototype, "handleCollect", null);
__decorate([
    (0, common_1.Post)('action/:id/append'),
    (0, swagger_1.ApiOperation)({
        summary: "Adicionar item",
        description: "Emite o QR Code de adição de item à encomenda já aberta.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(DELIVERY_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.ACTION,
        entity: 'LegacyDelivery',
        description: (req) => `Anexa volume à encomenda ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
        captureResponse: true,
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], LegacyDeliveryController.prototype, "handleAppend", null);
__decorate([
    (0, common_1.Post)('action/:id/pickup-extended'),
    (0, swagger_1.ApiOperation)({
        summary: "Retirar encomenda vencida",
        description: "Emite o QR Code binário de retirada com extensão de prazo.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(DELIVERY_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.ACTION,
        entity: 'LegacyDelivery',
        description: (req) => `Gera o QR de retirada com extensão de prazo da encomenda ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
        captureResponse: false,
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], LegacyDeliveryController.prototype, "handlePickupExtended", null);
__decorate([
    (0, common_1.Post)('action/:id/pickup-extended/whatsapp'),
    (0, swagger_1.ApiOperation)({
        summary: "Enviar o QR de retirada por WhatsApp",
        description: "Envia ao destinatário o QR Code de retirada com extensão de prazo.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(DELIVERY_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.ACTION,
        entity: 'LegacyDelivery',
        description: (req) => `Envia por WhatsApp a ${req?.body?.name} (${req?.body?.phone}) o QR de retirada com extensão de prazo da encomenda ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
        captureResponse: true,
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, legacy_delivery_search_dto_1.LegacyDeliveryPickupExtendedWhatsappDto]),
    __metadata("design:returntype", Promise)
], LegacyDeliveryController.prototype, "handlePickupExtendedWhatsapp", null);
exports.LegacyDeliveryController = LegacyDeliveryController = __decorate([
    (0, swagger_1.ApiTags)("Encomendas do legado"),
    (0, common_1.Controller)({ path: endpoint_name_1.EndpointName.legacyDelivery, version: '1' }),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [legacy_delivery_query_service_1.LegacyDeliveryQueryService,
        legacy_delivery_actions_service_1.LegacyDeliveryActionsService])
], LegacyDeliveryController);
//# sourceMappingURL=legacy-delivery.controller.js.map