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
exports.CondoAdminKpiController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const endpoint_name_1 = require("../../constants/endpoint-name");
const jwt_auth_guard_1 = require("../../../components/ec011.services-auth.modulocker.com.br/guards/jwt-auth.guard");
const has_profile_decorator_1 = require("../../../components/ec011.services-auth.modulocker.com.br/decorator/has-profile.decorator");
const get_auth_user_decorator_1 = require("../../../components/ec011.services-auth.modulocker.com.br/decorator/get-auth-user.decorator");
const account_types_enum_1 = require("../../../components/ec010.types.modulocker.com.br/account/account-types.enum");
const condo_admin_kpi_service_1 = require("../../services/delphi/condo-admin/condo-admin-kpi.service");
const CONDO_ADMIN_PROFILES = {
    profiles: [account_types_enum_1.AccountTypesNames.backoffice, account_types_enum_1.AccountTypesNames.condomanager],
    message: 'Acesso restrito ao backoffice e à gestão de condomínio',
};
let CondoAdminKpiController = class CondoAdminKpiController {
    constructor(kpis) {
        this.kpis = kpis;
    }
    scopeOf(user) {
        return user.accountType === account_types_enum_1.AccountTypes.condomanager
            ? (user.condoIds ?? [])
            : undefined;
    }
    async handleKpis(user, condoId, modulockerId, period) {
        return this.guard(async () => this.kpis.read({ condoId, modulockerId }, this.scopeOf(user), this.periodOf(period)));
    }
    async handleDeliveries(user, query) {
        return this.view(user, query, (kpis, period) => this.kpis.deliveries(kpis, period));
    }
    async handleSeries(user, query) {
        return this.view(user, query, (kpis, period) => this.kpis.series(kpis, period));
    }
    async handlePickupTime(user, query) {
        return this.view(user, query, (kpis, period) => this.kpis.pickupTime(kpis, period));
    }
    async handleHeatmap(user, query) {
        return this.view(user, query, (kpis, period) => this.kpis.heatmap(kpis, period));
    }
    async handleBacklog(user, query) {
        return this.view(user, query, (kpis) => this.kpis.backlog(kpis));
    }
    async handleBoxes(user, query) {
        return this.view(user, query, (kpis, period) => this.kpis.boxes(kpis, period));
    }
    async handleCarriers(user, query) {
        return this.view(user, query, (kpis, period) => this.kpis.carriers(kpis, period));
    }
    async handleUnits(user, query) {
        return this.view(user, query, (kpis, period) => this.kpis.units(kpis, period));
    }
    async handleUsers(user, query) {
        return this.view(user, query, (kpis, period) => this.kpis.users(kpis, period));
    }
    async handleEquipment(user, query) {
        return this.view(user, query, (kpis, period) => this.kpis.equipment(kpis, period));
    }
    async view(user, query, build) {
        return this.guard(async () => {
            const period = this.periodOf(query?.period);
            const kpis = await this.kpis.select({ condoId: query?.condoId, modulockerId: query?.modulockerId }, this.scopeOf(user));
            return build(kpis, period);
        });
    }
    periodOf(period) {
        if (!period)
            return condo_admin_kpi_service_1.KPI_DEFAULT_PERIOD;
        if (!(period in condo_admin_kpi_service_1.KPI_PERIODS))
            throw new common_1.HttpException(`Período inválido: ${period}. Aceitos: ${Object.keys(condo_admin_kpi_service_1.KPI_PERIODS).join(', ')}`, 400);
        return period;
    }
    async guard(operation) {
        try {
            return await operation();
        }
        catch (error) {
            if (error instanceof common_1.HttpException)
                throw error;
            throw new common_1.HttpException(error instanceof Error ? error.message : 'Erro ao ler os KPIs', 500);
        }
    }
};
exports.CondoAdminKpiController = CondoAdminKpiController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({
        summary: "KPIs das encomendas",
        description: "Entregas, retiradas, encomendas no armário, equipamentos, usuários e ocupação das portas.",
    }),
    (0, swagger_1.ApiQuery)({ name: 'condoId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'modulockerId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'period', required: false, enum: Object.keys(condo_admin_kpi_service_1.KPI_PERIODS) }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Query)('condoId')),
    __param(2, (0, common_1.Query)('modulockerId')),
    __param(3, (0, common_1.Query)('period')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], CondoAdminKpiController.prototype, "handleKpis", null);
__decorate([
    (0, common_1.Get)('deliveries'),
    (0, swagger_1.ApiOperation)({
        summary: "Encomendas no período",
        description: "Entregues, retiradas, coletadas, canceladas por origem, vencidas e com porta aberta, com taxa e variação contra o período anterior.",
    }),
    (0, swagger_1.ApiQuery)({ name: 'condoId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'modulockerId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'period', required: false, enum: Object.keys(condo_admin_kpi_service_1.KPI_PERIODS) }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], CondoAdminKpiController.prototype, "handleDeliveries", null);
__decorate([
    (0, common_1.Get)('series'),
    (0, swagger_1.ApiOperation)({
        summary: "Série de entregas e retiradas",
        description: "Por hora no período de 24h e por dia nos demais.",
    }),
    (0, swagger_1.ApiQuery)({ name: 'condoId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'modulockerId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'period', required: false, enum: Object.keys(condo_admin_kpi_service_1.KPI_PERIODS) }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], CondoAdminKpiController.prototype, "handleSeries", null);
__decorate([
    (0, common_1.Get)('pickup-time'),
    (0, swagger_1.ApiOperation)({
        summary: "Tempo de retirada",
        description: "Tempo entre a entrega na porta e a retirada: média, mediana, p90 e faixas.",
    }),
    (0, swagger_1.ApiQuery)({ name: 'condoId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'modulockerId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'period', required: false, enum: Object.keys(condo_admin_kpi_service_1.KPI_PERIODS) }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], CondoAdminKpiController.prototype, "handlePickupTime", null);
__decorate([
    (0, common_1.Get)('heatmap'),
    (0, swagger_1.ApiOperation)({
        summary: "Mapa de calor",
        description: "Entregas e retiradas por dia da semana e hora, no horário de Brasília.",
    }),
    (0, swagger_1.ApiQuery)({ name: 'condoId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'modulockerId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'period', required: false, enum: Object.keys(condo_admin_kpi_service_1.KPI_PERIODS) }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], CondoAdminKpiController.prototype, "handleHeatmap", null);
__decorate([
    (0, common_1.Get)('backlog'),
    (0, swagger_1.ApiOperation)({
        summary: "Encomendas na porta agora",
        description: "Por estado, vencidas pelo prazo e por idade. Não depende do período.",
    }),
    (0, swagger_1.ApiQuery)({ name: 'condoId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'modulockerId', required: false }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], CondoAdminKpiController.prototype, "handleBacklog", null);
__decorate([
    (0, common_1.Get)('boxes'),
    (0, swagger_1.ApiOperation)({
        summary: "Portas",
        description: "Portas por tamanho, entregas e giro no período, portas sem uso e ocupação.",
    }),
    (0, swagger_1.ApiQuery)({ name: 'condoId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'modulockerId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'period', required: false, enum: Object.keys(condo_admin_kpi_service_1.KPI_PERIODS) }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], CondoAdminKpiController.prototype, "handleBoxes", null);
__decorate([
    (0, common_1.Get)('carriers'),
    (0, swagger_1.ApiOperation)({
        summary: "Entregadores e formas de entrega",
        description: "Volume e tempo de retirada por entregador e por forma de entrega.",
    }),
    (0, swagger_1.ApiQuery)({ name: 'condoId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'modulockerId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'period', required: false, enum: Object.keys(condo_admin_kpi_service_1.KPI_PERIODS) }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], CondoAdminKpiController.prototype, "handleCarriers", null);
__decorate([
    (0, common_1.Get)('units'),
    (0, swagger_1.ApiOperation)({
        summary: "Unidades",
        description: "As que mais recebem, as que mais deixam vencer e as mais lentas para retirar.",
    }),
    (0, swagger_1.ApiQuery)({ name: 'condoId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'modulockerId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'period', required: false, enum: Object.keys(condo_admin_kpi_service_1.KPI_PERIODS) }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], CondoAdminKpiController.prototype, "handleUnits", null);
__decorate([
    (0, common_1.Get)('users'),
    (0, swagger_1.ApiOperation)({
        summary: "Moradores",
        description: "Com app, sem app, ativações no período, versão do app e sistema operacional.",
    }),
    (0, swagger_1.ApiQuery)({ name: 'condoId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'modulockerId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'period', required: false, enum: Object.keys(condo_admin_kpi_service_1.KPI_PERIODS) }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], CondoAdminKpiController.prototype, "handleUsers", null);
__decorate([
    (0, common_1.Get)('equipment'),
    (0, swagger_1.ApiOperation)({
        summary: "Equipamentos",
        description: "Online, último keep-alive e comandos da fila que falharam no período.",
    }),
    (0, swagger_1.ApiQuery)({ name: 'condoId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'modulockerId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'period', required: false, enum: Object.keys(condo_admin_kpi_service_1.KPI_PERIODS) }),
    (0, has_profile_decorator_1.UserHasProfile)(CONDO_ADMIN_PROFILES),
    __param(0, (0, get_auth_user_decorator_1.User)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], CondoAdminKpiController.prototype, "handleEquipment", null);
exports.CondoAdminKpiController = CondoAdminKpiController = __decorate([
    (0, swagger_1.ApiTags)("KPIs do legado"),
    (0, common_1.Controller)({ path: endpoint_name_1.EndpointName.condoAdminKpis, version: '1' }),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [condo_admin_kpi_service_1.CondoAdminKpiService])
], CondoAdminKpiController);
//# sourceMappingURL=condo-admin-kpi.controller.js.map