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
exports.CondoAdminCondoController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const endpoint_name_1 = require("../../constants/endpoint-name");
const jwt_auth_guard_1 = require("../../../components/ec011.services-auth.modulocker.com.br/guards/jwt-auth.guard");
const has_profile_decorator_1 = require("../../../components/ec011.services-auth.modulocker.com.br/decorator/has-profile.decorator");
const get_auth_user_decorator_1 = require("../../../components/ec011.services-auth.modulocker.com.br/decorator/get-auth-user.decorator");
const account_types_enum_1 = require("../../../components/ec010.types.modulocker.com.br/account/account-types.enum");
const ec022_audit_log_modulocker_com_br_1 = require("../../../components/ec022.audit-log.modulocker.com.br");
const condo_admin_condo_service_1 = require("../../services/delphi/condo-admin/condo-admin-condo.service");
const condo_admin_condo_dto_1 = require("./types/condo-admin-condo.dto");
const CONDO_ADMIN_PROFILES = {
    profiles: [account_types_enum_1.AccountTypesNames.backoffice, account_types_enum_1.AccountTypesNames.condomanager],
    message: 'Acesso restrito ao backoffice e à gestão de condomínio',
};
let CondoAdminCondoController = class CondoAdminCondoController {
    constructor(condos) {
        this.condos = condos;
    }
    scopeOf(user) {
        return user.accountType === account_types_enum_1.AccountTypes.condomanager
            ? (user.condoIds ?? [])
            : undefined;
    }
    async handleCities() {
        return this.guard(async () => this.condos.cities());
    }
    async handleSearch(user, search, offset, limit) {
        return this.guard(async () => this.condos.search({ search, offset: Number(offset), limit: Number(limit) }, this.scopeOf(user)));
    }
    async handleDetails(user, id) {
        return this.guard(async () => this.condos.find(id, this.scopeOf(user)));
    }
    async handleUpdate(user, id, body) {
        return this.guard(async () => {
            await this.condos.updateCondo(id, body, this.scopeOf(user));
            return this.condos.find(id, this.scopeOf(user));
        });
    }
    async handleModulockerUpdate(user, id, modulockerId, body) {
        return this.guard(async () => {
            await this.condos.updateModulocker(id, modulockerId, body, this.scopeOf(user));
            return this.condos.find(id, this.scopeOf(user));
        });
    }
    async guard(operation) {
        try {
            return await operation();
        }
        catch (error) {
            if (error instanceof condo_admin_condo_service_1.CondoAdminCondoNotFoundError)
                throw new common_1.HttpException(error.message, 404);
            if (error instanceof condo_admin_condo_service_1.CondoAdminCondoRefusedError)
                throw new common_1.HttpException(error.message, 422);
            if (error instanceof common_1.HttpException)
                throw error;
            throw new common_1.HttpException(error instanceof Error ? error.message : 'Erro ao executar a operação', 500);
        }
    }
};
exports.CondoAdminCondoController = CondoAdminCondoController;
__decorate([
    (0, common_1.Get)('cities'),
    (0, swagger_1.ApiOperation)({ summary: "Cidades", description: "As cidades que o endereço do modulocker aceita." }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CondoAdminCondoController.prototype, "handleCities", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({
        summary: "Buscar condomínios",
        description: "Busca por nome, site, razão social ou CNPJ, paginada.",
    }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'offset', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Query)('search')),
    __param(2, (0, common_1.Query)('offset')),
    __param(3, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], CondoAdminCondoController.prototype, "handleSearch", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({
        summary: "Detalhe do condomínio",
        description: "Condomínio, proprietário e modulockers com endereço e coordenadas.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], CondoAdminCondoController.prototype, "handleDetails", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({
        summary: "Alterar condomínio",
        description: "Alteração parcial de site, nome, razão social e CNPJ.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.UPDATE,
        entity: 'LegacyCondo',
        description: (req) => `Altera o condomínio ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, condo_admin_condo_dto_1.CondoAdminCondoUpdateDto]),
    __metadata("design:returntype", Promise)
], CondoAdminCondoController.prototype, "handleUpdate", null);
__decorate([
    (0, common_1.Patch)(':id/modulockers/:modulockerId'),
    (0, swagger_1.ApiOperation)({
        summary: "Alterar modulocker do condomínio",
        description: "Alteração parcial da ficha do modulocker, do endereço e das coordenadas.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.UPDATE,
        entity: 'LegacyModulocker',
        description: (req) => `Altera o modulocker ${req?.params?.modulockerId} do condomínio ${req?.params?.id}`,
        entityIdFrom: 'params.modulockerId',
    }),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Param)('modulockerId')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, condo_admin_condo_dto_1.CondoAdminModulockerUpdateDto]),
    __metadata("design:returntype", Promise)
], CondoAdminCondoController.prototype, "handleModulockerUpdate", null);
exports.CondoAdminCondoController = CondoAdminCondoController = __decorate([
    (0, swagger_1.ApiTags)("Condomínios do legado"),
    (0, common_1.Controller)({ path: endpoint_name_1.EndpointName.condoAdminCondos, version: '1' }),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [condo_admin_condo_service_1.CondoAdminCondoService])
], CondoAdminCondoController);
//# sourceMappingURL=condo-admin-condo.controller.js.map