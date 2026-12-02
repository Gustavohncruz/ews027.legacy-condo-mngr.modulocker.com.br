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
exports.CondoController = void 0;
const common_1 = require("@nestjs/common");
const endpoint_name_1 = require("../../constants/endpoint-name");
const condo_entity_1 = require("../../models/delphi/Condo/condo.entity");
const condo_legacy_service_1 = require("../../services/delphi/condo/condo-legacy.service");
const filter_extractor_decorator_1 = require("../../../components/ec018.query-filter.modulocker.com.br/core/filter-extractor.decorator");
const filter_from_1 = require("../../../components/ec018.query-filter.modulocker.com.br/filters-from/filter.from");
const condo_update_dto_1 = require("./types/condo-update.dto");
const appError_1 = require("../../exceptions/appError");
const swagger_1 = require("@nestjs/swagger");
let CondoController = class CondoController {
    constructor(condoService) {
        this.condoService = condoService;
    }
    async handleInsert(dto) {
        try {
            const condo = await this.condoService.insertCondoInfo(dto);
            return condo;
        }
        catch (error) {
            throw new common_1.HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400);
        }
    }
    async DeleteCondo(uuidInstall) {
        try {
            await this.condoService.deleteCondo(uuidInstall);
        }
        catch (error) {
            if (error instanceof appError_1.AppError) {
                throw error;
            }
            throw new common_1.HttpException('Erro interno ao processar a requisição', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async handleEdit(dto) {
        try {
            const condo = await this.condoService.updateCondo(dto);
            return condo;
        }
        catch (error) {
            throw new common_1.HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400);
        }
    }
    async handleList(filter) {
        try {
            const installs = await this.condoService.list(filter);
            return installs;
        }
        catch (error) {
            throw new common_1.HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400);
        }
    }
    async handleSize(filter) {
        try {
            const size = await this.condoService.count(filter);
            return size;
        }
        catch (error) {
            throw new common_1.HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400);
        }
    }
    async handleFilters() {
        try {
            return (0, filter_from_1.generateFiltersAndOrdenations)(condo_entity_1.MlInstall, true);
        }
        catch (error) {
            throw new common_1.HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400);
        }
    }
    async importCondo(uuidInstall) {
        try {
            const condo = await this.condoService.importCondo(uuidInstall);
            return condo;
        }
        catch (error) {
            throw new common_1.HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400);
        }
    }
};
exports.CondoController = CondoController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({
        summary: "Cadastrar condomínio",
        description: "Realiza o cadastro de um novo condomínio.",
    }),
    (0, swagger_1.ApiBody)({
        type: condo_update_dto_1.CondoInsertDTO,
        description: "Dados para criação do condomínio",
    }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: "Condomínio cadastrado com sucesso.",
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: "Erro ao cadastrar condomínio.",
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [condo_update_dto_1.CondoInsertDTO]),
    __metadata("design:returntype", Promise)
], CondoController.prototype, "handleInsert", null);
__decorate([
    (0, common_1.Delete)(':uuid'),
    (0, swagger_1.ApiOperation)({
        summary: "Excluir condomínio",
        description: "Remove um condomínio pelo UUID.",
    }),
    (0, swagger_1.ApiParam)({
        name: "uuid",
        example: "550E8400-E29B-41D4-A716-446655440000",
        description: "UUID do condomínio",
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: "Condomínio removido com sucesso.",
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: "Condomínio não encontrado.",
    }),
    __param(0, (0, common_1.Param)('uuid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CondoController.prototype, "DeleteCondo", null);
__decorate([
    (0, common_1.Patch)(),
    (0, swagger_1.ApiOperation)({
        summary: "Atualizar condomínio",
        description: "Atualiza os dados de um condomínio.",
    }),
    (0, swagger_1.ApiBody)({
        type: condo_update_dto_1.CondoUpdateDTO,
        description: "Dados para atualização",
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: "Condomínio atualizado com sucesso.",
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: "Erro ao atualizar condomínio.",
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [condo_update_dto_1.CondoUpdateDTO]),
    __metadata("design:returntype", Promise)
], CondoController.prototype, "handleEdit", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({
        summary: "Listar condomínios",
        description: "Retorna a lista de condomínios com filtros.",
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: "Lista retornada com sucesso.",
    }),
    __param(0, (0, filter_extractor_decorator_1.FilterExtractor)(condo_entity_1.MlInstall)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CondoController.prototype, "handleList", null);
__decorate([
    (0, common_1.Get)('size'),
    (0, swagger_1.ApiOperation)({
        summary: "Quantidade de condomínios",
        description: "Retorna a quantidade total de condomínios.",
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: "Quantidade retornada com sucesso.",
    }),
    __param(0, (0, filter_extractor_decorator_1.FilterExtractor)(condo_entity_1.MlInstall)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CondoController.prototype, "handleSize", null);
__decorate([
    (0, common_1.Get)('filters'),
    (0, swagger_1.ApiOperation)({
        summary: "Listar filtros",
        description: "Retorna os filtros disponíveis para pesquisa.",
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: "Filtros retornados com sucesso.",
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CondoController.prototype, "handleFilters", null);
__decorate([
    (0, common_1.Get)(':uuid'),
    (0, swagger_1.ApiOperation)({
        summary: "Importa condomínio",
        description: "Importa um condomínio pelo UUID.",
    }),
    (0, swagger_1.ApiParam)({
        name: "uuid",
        example: "550E8400-E29B-41D4-A716-446655440000",
        description: "UUID do condomínio",
    }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: "Condomínio cadastrado com sucesso.",
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: "Erro ao cadastrar condomínio.",
    }),
    __param(0, (0, common_1.Param)('uuid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CondoController.prototype, "importCondo", null);
exports.CondoController = CondoController = __decorate([
    (0, swagger_1.ApiTags)("Condomínio"),
    (0, common_1.Controller)({
        path: endpoint_name_1.EndpointName.condoInstall,
        version: "1",
    }),
    __metadata("design:paramtypes", [condo_legacy_service_1.CondoLegacyService])
], CondoController);
//# sourceMappingURL=condo.controller.js.map