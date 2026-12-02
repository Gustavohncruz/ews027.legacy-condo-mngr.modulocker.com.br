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
exports.CondoAdminRegistryController = void 0;
const common_1 = require("@nestjs/common");
const modulocker_sync_notify_interceptor_1 = require("../../interceptors/modulocker-sync-notify.interceptor");
const swagger_1 = require("@nestjs/swagger");
const endpoint_name_1 = require("../../constants/endpoint-name");
const jwt_auth_guard_1 = require("../../../components/ec011.services-auth.modulocker.com.br/guards/jwt-auth.guard");
const has_profile_decorator_1 = require("../../../components/ec011.services-auth.modulocker.com.br/decorator/has-profile.decorator");
const account_types_enum_1 = require("../../../components/ec010.types.modulocker.com.br/account/account-types.enum");
const ec022_audit_log_modulocker_com_br_1 = require("../../../components/ec022.audit-log.modulocker.com.br");
const registry_catalog_service_1 = require("../../services/delphi/condo-admin-registry/registry-catalog.service");
const registry_query_service_1 = require("../../services/delphi/condo-admin-registry/registry-query.service");
const registry_command_service_1 = require("../../services/delphi/condo-admin-registry/registry-command.service");
const registry_device_service_1 = require("../../services/delphi/condo-admin-registry/registry-device.service");
const condo_admin_registry_dto_1 = require("./types/condo-admin-registry.dto");
const REGISTRY_PROFILES = {
    profiles: [account_types_enum_1.AccountTypesNames.backoffice],
    message: 'Acesso restrito ao backoffice',
};
const audited = (entity, what) => (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
    operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.UPDATE,
    entity,
    description: (req) => `${what} do modulocker ${req?.params?.id} no legado`,
    entityIdFrom: 'params.id',
});
let CondoAdminRegistryController = class CondoAdminRegistryController {
    constructor(catalogs, query, commands, device) {
        this.catalogs = catalogs;
        this.query = query;
        this.commands = commands;
        this.device = device;
    }
    async handleCatalog(name) {
        return this.guard(async () => this.catalogs.read(name));
    }
    async handleSearch(search, offset, limit) {
        return this.guard(async () => this.query.search({
            search,
            offset: Number(offset),
            limit: Number(limit),
        }));
    }
    async handleCreate(body) {
        return this.guard(async () => this.query.find(await this.commands.createModulocker(body)));
    }
    async handleDetails(id) {
        return this.guard(async () => this.query.find(id));
    }
    async handleUpdate(id, body) {
        return this.guard(async () => {
            await this.commands.updateModulocker(id, body);
            return this.query.find(id);
        });
    }
    async handleOwner(id, body) {
        return this.guard(async () => {
            await this.commands.updateOwner(id, body);
            return this.query.find(id);
        });
    }
    async handleAddress(id, body) {
        return this.guard(async () => {
            await this.commands.updateAddress(id, body);
            return this.query.find(id);
        });
    }
    async handleAddComplementType(id, body) {
        return this.guard(async () => {
            await this.commands.addComplementType(id, body.typeId);
            return this.query.find(id);
        });
    }
    async handleOrderComplementTypes(id, body) {
        return this.guard(async () => {
            await this.commands.reorderComplementTypes(id, body.typeIds);
            return this.query.find(id);
        });
    }
    async handleReplaceComplementType(id, typeId, body) {
        return this.guard(async () => {
            await this.commands.replaceComplementType(id, typeId, body.newTypeId);
            return this.query.find(id);
        });
    }
    async handleDeleteComplementType(id, typeId) {
        return this.guard(async () => {
            await this.commands.deleteComplementType(id, typeId);
            return this.query.find(id);
        });
    }
    async handleDeliverySettings(id, body) {
        return this.guard(async () => {
            await this.commands.updateDeliverySettings(id, body);
            return this.query.find(id);
        });
    }
    async handleAddModule(id, body) {
        return this.guard(async () => {
            await this.commands.addModule(id, body);
            return this.query.find(id);
        });
    }
    async handleModule(id, moduleId, body) {
        return this.guard(async () => {
            await this.commands.updateModule(id, moduleId, body);
            return this.query.find(id);
        });
    }
    async handleBoxes(id, body) {
        return this.guard(async () => {
            await this.commands.updateBoxes(id, body.boxes);
            return this.query.find(id);
        });
    }
    async handleBox(id, tag, body) {
        return this.guard(async () => {
            await this.commands.updateBoxes(id, [{ ...body, tag }]);
            return this.query.find(id);
        });
    }
    async handleNormalizeBox(id, tag) {
        return this.guard(async () => this.device.normalizeBox(id, tag));
    }
    async handleNotifications(id, search) {
        return this.guard(async () => this.query.notifications(id, search));
    }
    async handleSendUsers(id) {
        return this.guard(async () => this.device.sendUsers(id));
    }
    async handleSendConfig(id) {
        return this.guard(async () => this.device.sendConfig(id, 'configuração'));
    }
    async handleSendReset(id) {
        return this.guard(async () => this.device.sendConfig(id, 'reset'));
    }
    async handleSendStatus(id, kind) {
        return this.guard(async () => {
            if (kind !== 'users' && kind !== 'config')
                throw new registry_query_service_1.RegistryModulockerNotFoundError(`Envio ${kind} não existe`);
            return this.device.sendStatus(id, kind);
        });
    }
    async handleParameters(id) {
        return this.guard(async () => this.commands.listParameters(id, 'mcm'));
    }
    async handleParameter(id, key, body) {
        return this.guard(async () => {
            await this.commands.updateParameter(id, 'mcm', key, body.value);
            return this.commands.listParameters(id, 'mcm');
        });
    }
    async handleOperationalParameters(id) {
        return this.guard(async () => this.commands.listParameters(id, 'operational'));
    }
    async handleOperationalParameter(id, key, body) {
        return this.guard(async () => {
            await this.commands.updateParameter(id, 'operational', key, body.value);
            return this.commands.listParameters(id, 'operational');
        });
    }
    async guard(operation) {
        try {
            return await operation();
        }
        catch (error) {
            if (error instanceof registry_query_service_1.RegistryModulockerNotFoundError
                || error instanceof registry_catalog_service_1.RegistryCatalogNotFoundError)
                throw new common_1.HttpException(error.message, 404);
            if (error instanceof registry_command_service_1.RegistryConflictError)
                throw new common_1.HttpException(error.message, 409);
            if (error instanceof registry_command_service_1.RegistryRefusedError)
                throw new common_1.HttpException(error.message, 422);
            if (error instanceof common_1.HttpException)
                throw error;
            throw new common_1.HttpException(error instanceof Error ? error.message : 'Erro ao executar a operação', 500);
        }
    }
};
exports.CondoAdminRegistryController = CondoAdminRegistryController;
__decorate([
    (0, common_1.Get)('catalogs/:name'),
    (0, swagger_1.ApiOperation)({
        summary: "Catálogo da ficha",
        description: "As listas dos combos do cadastro: cidades, UFs, integradores, status, parceiros, "
            + "modalidades, tipos de contrato e de portaria, tipos de complemento, modelos de armário, "
            + "parâmetros e tamanhos de porta, e as listas fixas de entregador, sirene, tipo de entrega e sim/não.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    __param(0, (0, common_1.Param)('name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleCatalog", null);
__decorate([
    (0, common_1.Get)('modulockers'),
    (0, swagger_1.ApiOperation)({
        summary: "Pesquisar modulockers",
        description: "A aba Pesquisa do MCMManut: por número do modulocker, descrição, cidade ou UF.",
    }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'offset', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    __param(0, (0, common_1.Query)('search')),
    __param(1, (0, common_1.Query)('offset')),
    __param(2, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleSearch", null);
__decorate([
    (0, common_1.Post)('modulockers'),
    (0, swagger_1.ApiOperation)({
        summary: "Incluir modulocker",
        description: "O Incluir e o Salvar do MCMManut numa transação: endereço, owner, condomínio, modulocker com "
            + "o número de série do form, tipos de complemento, armários, parâmetros, grupos, usuário automático e "
            + "os parâmetros operacionais do modulocker-modelo. Devolve a ficha.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.CREATE,
        entity: 'LegacyRegistryModulocker',
        description: (req) => `Inclui o modulocker ${req?.body?.razaoSocial ?? ''} no legado`,
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [condo_admin_registry_dto_1.RegistryNewModulockerDto]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleCreate", null);
__decorate([
    (0, common_1.Get)('modulockers/:id'),
    (0, swagger_1.ApiOperation)({
        summary: "Ficha do modulocker",
        description: "Owner, endereço, instalação, ficha, combos de entrega, tipos de complemento, grupos, "
            + "armários e portas — o que o MCMManut carrega ao abrir o modulocker.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleDetails", null);
__decorate([
    (0, common_1.Patch)('modulockers/:id'),
    (0, swagger_1.ApiOperation)({
        summary: "Alterar a ficha",
        description: "Os campos do painel do MCMManut. A descrição propaga para unidades lógicas e grupos; "
            + "a validade grava também VALIDITY ADD USER TOKEN.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    audited('LegacyRegistryModulocker', 'Altera a ficha'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, condo_admin_registry_dto_1.RegistryModulockerDto]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleUpdate", null);
__decorate([
    (0, common_1.Patch)('modulockers/:id/owner'),
    (0, swagger_1.ApiOperation)({ summary: "Alterar o owner", description: "Razão social e CNPJ." }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    audited('LegacyRegistryOwner', 'Altera o owner'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, condo_admin_registry_dto_1.RegistryOwnerDto]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleOwner", null);
__decorate([
    (0, common_1.Patch)('modulockers/:id/address'),
    (0, swagger_1.ApiOperation)({ summary: "Alterar o endereço", description: "O endereço do modulocker, que é o que o MCMManut edita." }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    audited('LegacyRegistryAddress', 'Altera o endereço'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, condo_admin_registry_dto_1.RegistryAddressDto]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleAddress", null);
__decorate([
    (0, common_1.Post)('modulockers/:id/complement-types'),
    (0, swagger_1.ApiOperation)({ summary: "Incluir tipo de complemento", description: "Entra no fim da ordem; tipo repetido é 409." }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    audited('LegacyRegistryComplementType', 'Inclui tipo de complemento'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, condo_admin_registry_dto_1.RegistryComplementTypeDto]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleAddComplementType", null);
__decorate([
    (0, common_1.Put)('modulockers/:id/complement-types/order'),
    (0, swagger_1.ApiOperation)({ summary: "Reordenar tipos de complemento", description: "A lista com todos os tipos, na ordem nova." }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    audited('LegacyRegistryComplementType', 'Reordena os tipos de complemento'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, condo_admin_registry_dto_1.RegistryComplementTypeOrderDto]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleOrderComplementTypes", null);
__decorate([
    (0, common_1.Put)('modulockers/:id/complement-types/:typeId'),
    (0, swagger_1.ApiOperation)({ summary: "Trocar tipo de complemento", description: "Troca o tipo e mantém a ordem." }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    audited('LegacyRegistryComplementType', 'Troca tipo de complemento'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('typeId', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, condo_admin_registry_dto_1.RegistryComplementTypeReplaceDto]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleReplaceComplementType", null);
__decorate([
    (0, common_1.Delete)('modulockers/:id/complement-types/:typeId'),
    (0, swagger_1.ApiOperation)({ summary: "Excluir tipo de complemento", description: "Os tipos que vinham depois sobem uma posição." }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    audited('LegacyRegistryComplementType', 'Exclui tipo de complemento'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('typeId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleDeleteComplementType", null);
__decorate([
    (0, common_1.Put)('modulockers/:id/delivery-settings'),
    (0, swagger_1.ApiOperation)({
        summary: "Combos de entrega",
        description: "Modo de entrega, sirene, tipo de entrega e QR Code; a chave que faltar é criada.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    audited('LegacyRegistryDeliverySettings', 'Altera os combos de entrega'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, condo_admin_registry_dto_1.RegistryDeliverySettingsDto]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleDeliverySettings", null);
__decorate([
    (0, common_1.Post)('modulockers/:id/modules'),
    (0, swagger_1.ApiOperation)({
        summary: "Incluir armário",
        description: "O Incluir módulo do MCMManut: o armário do modelo, a unidade lógica dele e uma porta por "
            + "detalhe do modelo, com as TAGs seguintes às do modulocker e a controladora em 255.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.CREATE,
        entity: 'LegacyRegistryModule',
        description: (req) => `Inclui armário no modulocker ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
    }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, condo_admin_registry_dto_1.RegistryNewModuleDto]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleAddModule", null);
__decorate([
    (0, common_1.Patch)('modulockers/:id/modules/:moduleId'),
    (0, swagger_1.ApiOperation)({ summary: "Alterar armário", description: "Descrição e endereço do bridge." }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    audited('LegacyRegistryModule', 'Altera armário'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('moduleId', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, condo_admin_registry_dto_1.RegistryModuleDto]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleModule", null);
__decorate([
    (0, common_1.Patch)('modulockers/:id/boxes'),
    (0, swagger_1.ApiOperation)({ summary: "Alterar portas em lote", description: "Cadeirante, reservado e térmico de várias portas." }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    audited('LegacyRegistryBox', 'Altera portas'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, condo_admin_registry_dto_1.RegistryBoxesDto]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleBoxes", null);
__decorate([
    (0, common_1.Patch)('modulockers/:id/boxes/:tag'),
    (0, swagger_1.ApiOperation)({ summary: "Alterar porta", description: "Cadeirante, reservado e térmico de uma porta." }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    audited('LegacyRegistryBox', 'Altera porta'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('tag', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, condo_admin_registry_dto_1.RegistryBoxDto]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleBox", null);
__decorate([
    (0, common_1.Post)('modulockers/:id/boxes/:tag/normalize'),
    (0, swagger_1.ApiOperation)({
        summary: "Normalizar porta",
        description: "Como o relatório de box com defeito do MCMManut: a ação 1 com o cenário 1 da porta e o "
            + "comando 7, direto na fila de comandos, e a notificação de defeito marcada como normalizada.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.UPDATE,
        entity: 'LegacyRegistryBox',
        description: (req) => `Normaliza a porta ${req?.params?.tag} do modulocker ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
    }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('tag', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleNormalizeBox", null);
__decorate([
    (0, common_1.Get)('modulockers/:id/notifications'),
    (0, swagger_1.ApiOperation)({
        summary: "Última comunicação",
        description: "As 5000 últimas notificações do modulocker; a busca é por número da porta, descrição ou tag.",
    }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleNotifications", null);
__decorate([
    (0, common_1.Post)('modulockers/:id/send/users'),
    (0, swagger_1.ApiOperation)({ summary: "Enviar atualização de usuários", description: "Tarefa de usuários na fila do Delphi." }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.UPDATE,
        entity: 'LegacyRegistrySend',
        description: (req) => `Envia usuários ao modulocker ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
    }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleSendUsers", null);
__decorate([
    (0, common_1.Post)('modulockers/:id/send/config'),
    (0, swagger_1.ApiOperation)({ summary: "Enviar atualização de configuração", description: "Tarefa de configuração na fila do Delphi." }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.UPDATE,
        entity: 'LegacyRegistrySend',
        description: (req) => `Envia configuração ao modulocker ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
    }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleSendConfig", null);
__decorate([
    (0, common_1.Post)('modulockers/:id/send/reset'),
    (0, swagger_1.ApiOperation)({
        summary: "Enviar reset",
        description: "Como no MCMManut, grava a mesma tarefa de configuração; o andamento é o de send/config.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    (0, ec022_audit_log_modulocker_com_br_1.AuditHttp)({
        operation: ec022_audit_log_modulocker_com_br_1.AuditOperation.UPDATE,
        entity: 'LegacyRegistrySend',
        description: (req) => `Envia reset ao modulocker ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
    }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleSendReset", null);
__decorate([
    (0, common_1.Get)('modulockers/:id/send/:kind'),
    (0, swagger_1.ApiOperation)({
        summary: "Andamento do envio",
        description: "kind = users ou config: onde está o último envio, do pedido à confirmação do equipamento.",
    }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('kind')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleSendStatus", null);
__decorate([
    (0, common_1.Get)('modulockers/:id/parameters'),
    (0, swagger_1.ApiOperation)({ summary: "Parâmetros do MCM", description: "A grade MLMCMPARAMETER." }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleParameters", null);
__decorate([
    (0, common_1.Put)('modulockers/:id/parameters/:key'),
    (0, swagger_1.ApiOperation)({ summary: "Alterar parâmetro do MCM", description: "Só o valor; a chave tem de existir." }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    audited('LegacyRegistryParameter', 'Altera parâmetro do MCM'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('key')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, condo_admin_registry_dto_1.RegistryParameterDto]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleParameter", null);
__decorate([
    (0, common_1.Get)('modulockers/:id/operational-parameters'),
    (0, swagger_1.ApiOperation)({ summary: "Parâmetros operacionais", description: "A grade MLPARAMETROOPERACIONAL." }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleOperationalParameters", null);
__decorate([
    (0, common_1.Put)('modulockers/:id/operational-parameters/:key'),
    (0, swagger_1.ApiOperation)({ summary: "Alterar parâmetro operacional", description: "Só o valor; a chave tem de existir." }),
    (0, has_profile_decorator_1.UserHasProfile)(REGISTRY_PROFILES),
    audited('LegacyRegistryParameter', 'Altera parâmetro operacional'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('key')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, condo_admin_registry_dto_1.RegistryParameterDto]),
    __metadata("design:returntype", Promise)
], CondoAdminRegistryController.prototype, "handleOperationalParameter", null);
exports.CondoAdminRegistryController = CondoAdminRegistryController = __decorate([
    (0, swagger_1.ApiTags)("Cadastro do legado"),
    (0, common_1.Controller)({ path: endpoint_name_1.EndpointName.condoAdminRegistry, version: '1' }),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.UseInterceptors)(modulocker_sync_notify_interceptor_1.ModulockerSyncNotifyInterceptor),
    __metadata("design:paramtypes", [registry_catalog_service_1.RegistryCatalogService,
        registry_query_service_1.RegistryQueryService,
        registry_command_service_1.RegistryCommandService,
        registry_device_service_1.RegistryDeviceService])
], CondoAdminRegistryController);
//# sourceMappingURL=condo-admin-registry.controller.js.map