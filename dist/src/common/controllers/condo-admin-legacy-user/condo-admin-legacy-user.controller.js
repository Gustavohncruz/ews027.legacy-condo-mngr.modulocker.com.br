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
exports.CondoAdminLegacyUserController = exports.CondoAdminLegacyCondoController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const endpoint_name_1 = require("../../constants/endpoint-name");
const jwt_auth_guard_1 = require("../../../components/ec011.services-auth.modulocker.com.br/guards/jwt-auth.guard");
const has_profile_decorator_1 = require("../../../components/ec011.services-auth.modulocker.com.br/decorator/has-profile.decorator");
const get_auth_user_decorator_1 = require("../../../components/ec011.services-auth.modulocker.com.br/decorator/get-auth-user.decorator");
const account_types_enum_1 = require("../../../components/ec010.types.modulocker.com.br/account/account-types.enum");
const ec022_audit_log_modulocker_com_br_1 = require("../../../components/ec022.audit-log.modulocker.com.br");
const app_bff_user_remove_service_1 = require("../../services/delphi/app-bff/app-bff-user-remove.service");
const condo_admin_legacy_user_service_1 = require("../../services/delphi/condo-admin/condo-admin-legacy-user.service");
const condo_admin_user_query_service_1 = require("../../services/delphi/condo-admin/condo-admin-user-query.service");
const condo_admin_user_command_service_1 = require("../../services/delphi/condo-admin/condo-admin-user-command.service");
const condo_admin_user_access_service_1 = require("../../services/delphi/condo-admin/condo-admin-user-access.service");
const condo_admin_legacy_user_dto_1 = require("./types/condo-admin-legacy-user.dto");
const frontend_cad_user_dto_1 = require("../frontend-cad-user/type/frontend-cad-user.dto");
const CONDO_ADMIN_PROFILES = {
    profiles: [account_types_enum_1.AccountTypesNames.backoffice, account_types_enum_1.AccountTypesNames.condomanager],
    message: 'Acesso restrito ao backoffice e à gestão de condomínio',
};
function scopeOf(user) {
    return user.accountType === account_types_enum_1.AccountTypes.condomanager
        ? (user.condoIds ?? [])
        : undefined;
}
async function guard(operation) {
    try {
        return await operation();
    }
    catch (error) {
        if (error instanceof app_bff_user_remove_service_1.UserRemoveRequestError)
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
let CondoAdminLegacyCondoController = class CondoAdminLegacyCondoController {
    constructor(users) {
        this.users = users;
    }
    async handleKinds(user, condoId) {
        return guard(async () => this.users.listKinds(condoId, scopeOf(user)));
    }
};
exports.CondoAdminLegacyCondoController = CondoAdminLegacyCondoController;
__decorate([
    (0, common_1.Get)(':condoId/kinds'),
    (0, swagger_1.ApiOperation)({
        summary: "Complementos do condomínio",
        description: "Torre, apartamento: os tipos dos modulockers do condomínio, com os valores do padrão quando houver.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.READ,
        entity: 'LegacyCondo',
        description: (req) => `Lista os complementos do condomínio ${req?.params?.condoId} no legado`,
        entityIdFrom: 'params.condoId',
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('condoId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], CondoAdminLegacyCondoController.prototype, "handleKinds", null);
exports.CondoAdminLegacyCondoController = CondoAdminLegacyCondoController = __decorate([
    (0, swagger_1.ApiTags)("Moradores do legado"),
    (0, common_1.Controller)({ path: endpoint_name_1.EndpointName.condoAdminLegacyCondos, version: '1' }),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [condo_admin_legacy_user_service_1.CondoAdminLegacyUserService])
], CondoAdminLegacyCondoController);
let CondoAdminLegacyUserController = class CondoAdminLegacyUserController {
    constructor(users) {
        this.users = users;
    }
    async handleCreate(user, body) {
        return guard(async () => this.users.create(body, scopeOf(user)));
    }
    async handleUpdate(user, id, body) {
        return guard(async () => this.users.update(id, body, scopeOf(user)));
    }
    async handleRemove(user, id, condoId) {
        return guard(async () => {
            await this.users.remove(id, condoId, scopeOf(user));
            return { removed: true };
        });
    }
    findAll(query) {
        return this.users.findAll(query);
    }
    listMcmsAtivos() {
        return this.users.listMcmsAtivos();
    }
    getComplementosConfigMcm(idMcm) {
        return this.users.getComplementosConfigMcm(idMcm);
    }
    listStatusUsuario() {
        return this.users.listStatusUsuario();
    }
    findOne(id) {
        return this.users.findOne(id);
    }
    create(dto) {
        return this.users.create2(dto);
    }
    update(id, dto) {
        return this.users.update2(id, dto);
    }
};
exports.CondoAdminLegacyUserController = CondoAdminLegacyUserController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({
        summary: "Cadastrar morador",
        description: "Coloca o morador em todos os modulockers do condomínio. A mesma pessoa removida da mesma unidade é reativada; ativa, é conflito.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.CREATE,
        entity: 'LegacyResident',
        description: (req) => `Cadastra o telefone ${req?.body?.phone} no condomínio ${req?.body?.condoId} do legado`,
        captureResponse: true,
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, condo_admin_legacy_user_dto_1.CondoAdminLegacyUserDto]),
    __metadata("design:returntype", Promise)
], CondoAdminLegacyUserController.prototype, "handleCreate", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, swagger_1.ApiOperation)({
        summary: "Alterar morador",
        description: "Nome e complementos naquele condomínio. O telefone não muda; complemento que não veio fica como está.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.UPDATE,
        entity: 'LegacyResident',
        description: (req) => `Altera o morador ${req?.params?.id} no condomínio ${req?.body?.condoId} do legado`,
        entityIdFrom: 'params.id',
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, condo_admin_legacy_user_dto_1.CondoAdminLegacyUserDto]),
    __metadata("design:returntype", Promise)
], CondoAdminLegacyUserController.prototype, "handleUpdate", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({
        summary: "Remover morador",
        description: "Remoção lógica: o vínculo com os modulockers do condomínio fica removido; o cadastro continua.",
    }),
    (0, swagger_1.ApiQuery)({ name: 'condoId', required: true }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.REMOVE,
        entity: 'LegacyResident',
        description: (req) => `Remove o morador ${req?.params?.id} do condomínio ${req?.query?.condoId} do legado`,
        entityIdFrom: 'params.id',
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Query)('condoId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, Number]),
    __metadata("design:returntype", Promise)
], CondoAdminLegacyUserController.prototype, "handleRemove", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [frontend_cad_user_dto_1.FilterUsuarioDto]),
    __metadata("design:returntype", void 0)
], CondoAdminLegacyUserController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('lookups/mcms'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], CondoAdminLegacyUserController.prototype, "listMcmsAtivos", null);
__decorate([
    (0, common_1.Get)('lookups/mcms/:idMcm/complementos'),
    __param(0, (0, common_1.Param)('idMcm', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], CondoAdminLegacyUserController.prototype, "getComplementosConfigMcm", null);
__decorate([
    (0, common_1.Get)('lookups/status'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], CondoAdminLegacyUserController.prototype, "listStatusUsuario", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], CondoAdminLegacyUserController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)('user'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [frontend_cad_user_dto_1.CreateUsuarioDto]),
    __metadata("design:returntype", void 0)
], CondoAdminLegacyUserController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, frontend_cad_user_dto_1.UpdateUsuarioDto]),
    __metadata("design:returntype", void 0)
], CondoAdminLegacyUserController.prototype, "update", null);
exports.CondoAdminLegacyUserController = CondoAdminLegacyUserController = __decorate([
    (0, swagger_1.ApiTags)("Moradores do legado"),
    (0, common_1.Controller)({ path: endpoint_name_1.EndpointName.condoAdminLegacyUsers, version: '1' }),
    __metadata("design:paramtypes", [condo_admin_legacy_user_service_1.CondoAdminLegacyUserService])
], CondoAdminLegacyUserController);
//# sourceMappingURL=condo-admin-legacy-user.controller.js.map