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
exports.CondoAdminModulockerController = void 0;
const common_1 = require("@nestjs/common");
const modulocker_sync_notify_interceptor_1 = require("../../interceptors/modulocker-sync-notify.interceptor");
const swagger_1 = require("@nestjs/swagger");
const endpoint_name_1 = require("../../constants/endpoint-name");
const jwt_auth_guard_1 = require("../../../components/ec011.services-auth.modulocker.com.br/guards/jwt-auth.guard");
const has_profile_decorator_1 = require("../../../components/ec011.services-auth.modulocker.com.br/decorator/has-profile.decorator");
const get_auth_user_decorator_1 = require("../../../components/ec011.services-auth.modulocker.com.br/decorator/get-auth-user.decorator");
const account_types_enum_1 = require("../../../components/ec010.types.modulocker.com.br/account/account-types.enum");
const ec022_audit_log_modulocker_com_br_1 = require("../../../components/ec022.audit-log.modulocker.com.br");
const condo_admin_modulocker_users_send_service_1 = require("../../services/delphi/condo-admin/condo-admin-modulocker-users-send.service");
const condo_admin_business_model_service_1 = require("../../services/delphi/condo-admin/condo-admin-business-model.service");
const condo_admin_business_model_dto_1 = require("./types/condo-admin-business-model.dto");
const CONDO_ADMIN_PROFILES = {
    profiles: [account_types_enum_1.AccountTypesNames.backoffice, account_types_enum_1.AccountTypesNames.condomanager],
    message: 'Acesso restrito ao backoffice e à gestão de condomínio',
};
let CondoAdminModulockerController = class CondoAdminModulockerController {
    constructor(usersSend, businessModel) {
        this.usersSend = usersSend;
        this.businessModel = businessModel;
    }
    scopeOf(user) {
        return user.accountType === account_types_enum_1.AccountTypes.condomanager
            ? (user.condoIds ?? [])
            : undefined;
    }
    async handleUsersSendStatus(user, id) {
        return this.guard(async () => this.usersSend.status(id, this.scopeOf(user)));
    }
    async handleUsersSend(user, id) {
        return this.guard(async () => this.usersSend.send(id, this.scopeOf(user)));
    }
    async handleBusinessModel(user, id) {
        return this.guard(async () => this.businessModel.find(id, this.scopeOf(user)));
    }
    async handleBusinessModelCreate(user, id, body) {
        return this.guard(async () => this.businessModel.create(id, body, this.scopeOf(user)));
    }
    async handleBusinessModelSend(user, id) {
        return this.guard(async () => this.businessModel.send(id, this.scopeOf(user)));
    }
    async handleBusinessModelUpdate(user, id, key, body) {
        return this.guard(async () => this.businessModel.update(id, key, body?.value, this.scopeOf(user)));
    }
    async handleBusinessModelRemove(user, id, key) {
        return this.guard(async () => this.businessModel.remove(id, key, this.scopeOf(user)));
    }
    async guard(operation) {
        try {
            return await operation();
        }
        catch (error) {
            if (error instanceof condo_admin_modulocker_users_send_service_1.CondoAdminModulockerNotFoundError
                || error instanceof condo_admin_business_model_service_1.CondoAdminBusinessModelNotFoundError)
                throw new common_1.HttpException(error.message, 404);
            if (error instanceof condo_admin_business_model_service_1.CondoAdminBusinessModelConflictError)
                throw new common_1.HttpException(error.message, 409);
            if (error instanceof condo_admin_modulocker_users_send_service_1.CondoAdminModulockerRefusedError
                || error instanceof condo_admin_business_model_service_1.CondoAdminBusinessModelRefusedError)
                throw new common_1.HttpException(error.message, 422);
            if (error instanceof common_1.HttpException)
                throw error;
            throw new common_1.HttpException(error instanceof Error ? error.message : 'Erro ao executar a operação', 500);
        }
    }
};
exports.CondoAdminModulockerController = CondoAdminModulockerController;
__decorate([
    (0, common_1.Get)(':id/users/send'),
    (0, swagger_1.ApiOperation)({
        summary: "Andamento do envio de usuários",
        description: "Onde está o último envio da lista de usuários a este modulocker, até a confirmação do equipamento.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], CondoAdminModulockerController.prototype, "handleUsersSendStatus", null);
__decorate([
    (0, common_1.Post)(':id/users/send'),
    (0, swagger_1.ApiOperation)({
        summary: "Forçar o envio de usuários",
        description: "Pede ao modulocker que baixe de novo a lista inteira de usuários. O andamento vem na resposta e no GET.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.ACTION,
        entity: 'LegacyModulocker',
        description: (req) => `Força o envio de usuários ao modulocker ${req?.params?.id}`,
        entityIdFrom: 'params.id',
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], CondoAdminModulockerController.prototype, "handleUsersSend", null);
__decorate([
    (0, common_1.Get)(':id/business-model'),
    (0, swagger_1.ApiOperation)({
        summary: "Business model do modulocker",
        description: "Os parâmetros de operação e se a última alteração chegou ao equipamento.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], CondoAdminModulockerController.prototype, "handleBusinessModel", null);
__decorate([
    (0, common_1.Post)(':id/business-model'),
    (0, swagger_1.ApiOperation)({
        summary: "Criar parâmetro",
        description: "Acrescenta uma chave ao business model e avisa o modulocker.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.CREATE,
        entity: 'LegacyBusinessModel',
        description: (req) => `Cria o parâmetro ${req?.body?.key} no modulocker ${req?.params?.id}`,
        entityIdFrom: 'params.id',
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, condo_admin_business_model_dto_1.CondoAdminBusinessModelCreateDto]),
    __metadata("design:returntype", Promise)
], CondoAdminModulockerController.prototype, "handleBusinessModelCreate", null);
__decorate([
    (0, common_1.Post)(':id/business-model/send'),
    (0, swagger_1.ApiOperation)({
        summary: "Reenviar o business model",
        description: "Pede de novo ao modulocker que baixe os parâmetros, sem alterar nada.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.ACTION,
        entity: 'LegacyBusinessModel',
        description: (req) => `Reenvia o business model ao modulocker ${req?.params?.id}`,
        entityIdFrom: 'params.id',
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], CondoAdminModulockerController.prototype, "handleBusinessModelSend", null);
__decorate([
    (0, common_1.Patch)(':id/business-model/:key'),
    (0, swagger_1.ApiOperation)({
        summary: "Alterar parâmetro",
        description: "Troca o valor de uma chave e avisa o modulocker.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.UPDATE,
        entity: 'LegacyBusinessModel',
        description: (req) => `Altera o parâmetro ${req?.params?.key} do modulocker ${req?.params?.id}`,
        entityIdFrom: 'params.id',
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Param)('key')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, condo_admin_business_model_dto_1.CondoAdminBusinessModelUpdateDto]),
    __metadata("design:returntype", Promise)
], CondoAdminModulockerController.prototype, "handleBusinessModelUpdate", null);
__decorate([
    (0, common_1.Delete)(':id/business-model/:key'),
    (0, swagger_1.ApiOperation)({
        summary: "Remover parâmetro",
        description: "Tira uma chave do business model e avisa o modulocker.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.REMOVE,
        entity: 'LegacyBusinessModel',
        description: (req) => `Remove o parâmetro ${req?.params?.key} do modulocker ${req?.params?.id}`,
        entityIdFrom: 'params.id',
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Param)('key')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], CondoAdminModulockerController.prototype, "handleBusinessModelRemove", null);
exports.CondoAdminModulockerController = CondoAdminModulockerController = __decorate([
    (0, swagger_1.ApiTags)("Modulockers do legado"),
    (0, common_1.Controller)({ path: endpoint_name_1.EndpointName.condoAdminModulockers, version: '1' }),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.UseInterceptors)(modulocker_sync_notify_interceptor_1.ModulockerSyncNotifyInterceptor),
    __metadata("design:paramtypes", [condo_admin_modulocker_users_send_service_1.CondoAdminModulockerUsersSendService,
        condo_admin_business_model_service_1.CondoAdminBusinessModelService])
], CondoAdminModulockerController);
//# sourceMappingURL=condo-admin-modulocker.controller.js.map