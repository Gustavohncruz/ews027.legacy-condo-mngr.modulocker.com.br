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
exports.CondoAdminUserController = void 0;
const common_1 = require("@nestjs/common");
const modulocker_sync_notify_interceptor_1 = require("../../interceptors/modulocker-sync-notify.interceptor");
const swagger_1 = require("@nestjs/swagger");
const endpoint_name_1 = require("../../constants/endpoint-name");
const jwt_auth_guard_1 = require("../../../components/ec011.services-auth.modulocker.com.br/guards/jwt-auth.guard");
const has_profile_decorator_1 = require("../../../components/ec011.services-auth.modulocker.com.br/decorator/has-profile.decorator");
const get_auth_user_decorator_1 = require("../../../components/ec011.services-auth.modulocker.com.br/decorator/get-auth-user.decorator");
const account_types_enum_1 = require("../../../components/ec010.types.modulocker.com.br/account/account-types.enum");
const ec022_audit_log_modulocker_com_br_1 = require("../../../components/ec022.audit-log.modulocker.com.br");
const legacy_filter_1 = require("../../services/delphi/legacy-filter/legacy-filter");
const condo_admin_user_query_service_1 = require("../../services/delphi/condo-admin/condo-admin-user-query.service");
const condo_admin_user_command_service_1 = require("../../services/delphi/condo-admin/condo-admin-user-command.service");
const condo_admin_user_access_service_1 = require("../../services/delphi/condo-admin/condo-admin-user-access.service");
const app_bff_user_remove_service_1 = require("../../services/delphi/app-bff/app-bff-user-remove.service");
const legacy_delivery_search_dto_1 = require("../legacy-delivery/types/legacy-delivery-search.dto");
const condo_admin_user_dto_1 = require("./types/condo-admin-user.dto");
const CONDO_ADMIN_PROFILES = {
    profiles: [account_types_enum_1.AccountTypesNames.backoffice, account_types_enum_1.AccountTypesNames.condomanager],
    message: 'Acesso restrito ao backoffice e à gestão de condomínio',
};
let CondoAdminUserController = class CondoAdminUserController {
    constructor(query, commands, access) {
        this.query = query;
        this.commands = commands;
        this.access = access;
    }
    scopeOf(user) {
        return user.accountType === account_types_enum_1.AccountTypes.condomanager
            ? (user.condoIds ?? [])
            : undefined;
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
    async handleInvite(user, body) {
        return this.guard(async () => this.commands.invite(body, this.scopeOf(user)));
    }
    async handleUpdate(user, id, body) {
        return this.guard(async () => {
            await this.commands.update(id, body, this.scopeOf(user));
            return this.query.findDetailed(id, this.scopeOf(user));
        });
    }
    async handleRemove(user, id, modulockerId) {
        return this.guard(async () => {
            await this.commands.remove(id, modulockerId, this.scopeOf(user));
            return { removed: true };
        });
    }
    async handleSend(user, id) {
        return this.guard(async () => {
            await this.commands.send(id, this.scopeOf(user));
            return this.query.findDetailed(id, this.scopeOf(user));
        });
    }
    async handlePending(user, query) {
        return this.guard(async () => this.access.listPending(query.condoId, this.scopeOf(user)));
    }
    async handlePendingDecide(user, body) {
        return this.guard(async () => this.access.decide(body.condoId, body.userId, body.approve, this.scopeOf(user)));
    }
    async handleBlock(user, id, body) {
        return this.guard(async () => {
            await this.access.setBlocked(id, body.condoId, true, this.scopeOf(user));
            return this.query.findDetailed(id, this.scopeOf(user));
        });
    }
    async handleUnblock(user, id, body) {
        return this.guard(async () => {
            await this.access.setBlocked(id, body.condoId, false, this.scopeOf(user));
            return this.query.findDetailed(id, this.scopeOf(user));
        });
    }
    async guard(operation) {
        try {
            return await operation();
        }
        catch (error) {
            if (error instanceof legacy_filter_1.LegacyFilterError || error instanceof app_bff_user_remove_service_1.UserRemoveRequestError)
                throw new common_1.HttpException(error.message, 400);
            if (error instanceof condo_admin_user_query_service_1.CondoAdminUserNotFoundError)
                throw new common_1.HttpException(error.message, 404);
            if (error instanceof condo_admin_user_command_service_1.CondoAdminUserRefusedError)
                throw new common_1.HttpException(error.message, 422);
            if (error instanceof condo_admin_user_access_service_1.CondoAdminUserConflictError)
                throw new common_1.HttpException(error.message, 409);
            if (error instanceof common_1.HttpException)
                throw error;
            throw new common_1.HttpException(error instanceof Error ? error.message : 'Erro ao executar a operação', 500);
        }
    }
};
exports.CondoAdminUserController = CondoAdminUserController;
__decorate([
    (0, common_1.Get)('filters'),
    (0, swagger_1.ApiOperation)({ summary: "Filtros da listagem" }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CondoAdminUserController.prototype, "handleFilters", null);
__decorate([
    (0, common_1.Post)('search'),
    (0, swagger_1.ApiOperation)({
        summary: "Buscar moradores",
        description: "Busca por nome, telefone ou CPF, filtro por atributo, ordenação e paginação.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, legacy_delivery_search_dto_1.LegacyDeliverySearchDto]),
    __metadata("design:returntype", Promise)
], CondoAdminUserController.prototype, "handleSearch", null);
__decorate([
    (0, common_1.Get)('details/:id'),
    (0, swagger_1.ApiOperation)({
        summary: "Detalhe do morador",
        description: "Cadastro, modulockers, complementos e se a última alteração chegou a cada modulocker.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], CondoAdminUserController.prototype, "handleDetails", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({
        summary: "Convidar morador",
        description: "Coloca o morador nos modulockers pelo telefone; ele ativa o cadastro pelo app.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.CREATE,
        entity: 'LegacyResident',
        description: (req) => `Convida o telefone ${req?.body?.phone} no legado`,
        captureResponse: true,
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, condo_admin_user_dto_1.CondoAdminUserInviteDto]),
    __metadata("design:returntype", Promise)
], CondoAdminUserController.prototype, "handleInvite", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({
        summary: "Alterar morador",
        description: "Alteração parcial do cadastro e dos complementos; avisa os modulockers.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.UPDATE,
        entity: 'LegacyResident',
        description: (req) => `Altera o morador ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, condo_admin_user_dto_1.CondoAdminUserUpdateDto]),
    __metadata("design:returntype", Promise)
], CondoAdminUserController.prototype, "handleUpdate", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({
        summary: "Remover morador",
        description: "Tira o morador de um modulocker, ou de todos os do escopo; o cadastro continua.",
    }),
    (0, swagger_1.ApiQuery)({ name: 'modulockerId', required: false }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.REMOVE,
        entity: 'LegacyResident',
        description: (req) => `Remove o morador ${req?.params?.id} do legado`,
        entityIdFrom: 'params.id',
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Query)('modulockerId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], CondoAdminUserController.prototype, "handleRemove", null);
__decorate([
    (0, common_1.Post)(':id/send'),
    (0, swagger_1.ApiOperation)({
        summary: "Reenviar morador aos modulockers",
        description: "Pede de novo o envio, sem alterar o cadastro. O andamento aparece no detalhe.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.ACTION,
        entity: 'LegacyResident',
        description: (req) => `Reenvia o morador ${req?.params?.id} aos modulockers`,
        entityIdFrom: 'params.id',
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], CondoAdminUserController.prototype, "handleSend", null);
__decorate([
    (0, common_1.Get)('pending'),
    (0, swagger_1.ApiOperation)({
        summary: "Moradores aguardando o síndico",
        description: "Os que esperam aprovação (estado 4) ou estão bloqueados (estado 3) no condomínio, como a lista do app.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.READ,
        entity: 'LegacyResident',
        description: (req) => `Lista os moradores pendentes do condomínio ${req?.query?.condoId} no legado`,
        entityIdFrom: 'query.condoId',
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, condo_admin_user_dto_1.CondoAdminUserPendingQueryDto]),
    __metadata("design:returntype", Promise)
], CondoAdminUserController.prototype, "handlePending", null);
__decorate([
    (0, common_1.Post)('pending/decide'),
    (0, swagger_1.ApiOperation)({
        summary: "Aprovar ou recusar morador pendente",
        description: "A mesma decisão do app. Recusar apaga o morador do legado, a conta inteira.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.ACTION,
        entity: 'LegacyResident',
        description: (req) => `${req?.body?.approve ? 'Aprova' : 'Recusa'} o morador ${req?.body?.userId} no legado`,
        entityIdFrom: 'body.userId',
        captureResponse: true,
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, condo_admin_user_dto_1.CondoAdminUserPendingDecideDto]),
    __metadata("design:returntype", Promise)
], CondoAdminUserController.prototype, "handlePendingDecide", null);
__decorate([
    (0, common_1.Post)(':id/block'),
    (0, swagger_1.ApiOperation)({
        summary: "Bloquear morador",
        description: "O mesmo bloqueio do app: alcança a conta no legado, e não só o condomínio informado.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.ACTION,
        entity: 'LegacyResident',
        description: (req) => `Bloqueia o morador ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, condo_admin_user_dto_1.CondoAdminUserBlockDto]),
    __metadata("design:returntype", Promise)
], CondoAdminUserController.prototype, "handleBlock", null);
__decorate([
    (0, common_1.Post)(':id/unblock'),
    (0, swagger_1.ApiOperation)({
        summary: "Desbloquear morador",
        description: "O mesmo desbloqueio do app: o morador volta a entrar e os vínculos suspensos voltam a valer.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.ACTION,
        entity: 'LegacyResident',
        description: (req) => `Desbloqueia o morador ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, condo_admin_user_dto_1.CondoAdminUserBlockDto]),
    __metadata("design:returntype", Promise)
], CondoAdminUserController.prototype, "handleUnblock", null);
exports.CondoAdminUserController = CondoAdminUserController = __decorate([
    (0, swagger_1.ApiTags)("Moradores do legado"),
    (0, common_1.Controller)({ path: endpoint_name_1.EndpointName.condoAdminUsers, version: '1' }),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.UseInterceptors)(modulocker_sync_notify_interceptor_1.ModulockerSyncNotifyInterceptor),
    __metadata("design:paramtypes", [condo_admin_user_query_service_1.CondoAdminUserQueryService,
        condo_admin_user_command_service_1.CondoAdminUserCommandService,
        condo_admin_user_access_service_1.CondoAdminUserAccessService])
], CondoAdminUserController);
//# sourceMappingURL=condo-admin-user.controller.js.map