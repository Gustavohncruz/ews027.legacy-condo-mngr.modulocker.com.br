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
exports.ModulockerController = void 0;
const common_1 = require("@nestjs/common");
const MlMcm_entity_1 = require("../../models/delphi/MlMcm/MlMcm.entity");
const modulocker_service_1 = require("../../services/delphi/modulocker/modulocker.service");
const filter_extractor_decorator_1 = require("../../../components/ec018.query-filter.modulocker.com.br/core/filter-extractor.decorator");
const filter_from_1 = require("../../../components/ec018.query-filter.modulocker.com.br/filters-from/filter.from");
const appError_1 = require("../../exceptions/appError");
const modulocker_update_dto_1 = require("./types/modulocker-update.dto");
const modulocker_insert_dto_1 = require("./types/modulocker-insert.dto");
const swagger_1 = require("@nestjs/swagger");
let ModulockerController = class ModulockerController {
    constructor(modulockerService) {
        this.modulockerService = modulockerService;
    }
    async handleListModulockers(filter) {
        try {
            const modulockers = await this.modulockerService.list(filter);
            return modulockers;
        }
        catch (error) {
            throw new common_1.HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400);
        }
    }
    async handleSizeOfModulockers(filter) {
        try {
            const count = await this.modulockerService.count(filter);
            return count;
        }
        catch (error) {
            throw new common_1.HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400);
        }
    }
    async handleFilters() {
        try {
            return (0, filter_from_1.generateFiltersAndOrdenations)(MlMcm_entity_1.MlMcm, true);
        }
        catch (error) {
            throw new common_1.HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400);
        }
    }
    async handleUpdateDescription(dto) {
        try {
            const modulocker = await this.modulockerService.updateModulockerCondoInfo(dto);
            return modulocker;
        }
        catch (error) {
            throw new common_1.HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400);
        }
    }
    async handleInsertModulockers(dto) {
        try {
            const modulocker = await this.modulockerService.insertModulockerCondoInfo(dto);
            return modulocker;
        }
        catch (error) {
            throw new common_1.HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400);
        }
    }
    async handlePatchModulocker(dto) {
        try {
            const modulocker = await this.modulockerService.patchModulockerCondoInfo(dto);
            return modulocker;
        }
        catch (error) {
            throw new common_1.HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400);
        }
    }
    async DeleteCondo(uuidMcm) {
        try {
            await this.modulockerService.deleteModulocker(uuidMcm);
        }
        catch (error) {
            if (error instanceof appError_1.AppError) {
                throw error;
            }
            throw new common_1.HttpException('Erro interno ao processar a requisição', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async keepAliveMCM(snMcm, res) {
        const ticketToken = await this.modulockerService.processKeepAlive(snMcm);
        if (!ticketToken) {
            return res.status(common_1.HttpStatus.OK).send();
        }
        return res.status(common_1.HttpStatus.OK).json({ TICKET: ticketToken });
    }
    async importModulockerCondo(uuidInstall) {
        try {
            return await this.modulockerService.importModulockerCondo(uuidInstall);
        }
        catch (error) {
            if (error instanceof appError_1.AppError) {
                throw error;
            }
            throw new common_1.HttpException('Erro interno ao processar a requisição', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
};
exports.ModulockerController = ModulockerController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({
        summary: "Listar Modulockers",
        description: "Retorna a lista de Modulockers com filtros.",
    }),
    (0, swagger_1.ApiOkResponse)({
        description: "Lista retornada com sucesso.",
    }),
    (0, swagger_1.ApiBadRequestResponse)({
        description: "Erro ao listar registros.",
    }),
    __param(0, (0, filter_extractor_decorator_1.FilterExtractor)(MlMcm_entity_1.MlMcm)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ModulockerController.prototype, "handleListModulockers", null);
__decorate([
    (0, common_1.Get)('size'),
    (0, swagger_1.ApiOperation)({
        summary: "Quantidade de Modulockers",
        description: "Retorna a quantidade de registros conforme filtros.",
    }),
    (0, swagger_1.ApiOkResponse)({
        description: "Quantidade retornada com sucesso.",
    }),
    (0, swagger_1.ApiBadRequestResponse)({
        description: "Erro ao contar registros.",
    }),
    __param(0, (0, filter_extractor_decorator_1.FilterExtractor)(MlMcm_entity_1.MlMcm)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ModulockerController.prototype, "handleSizeOfModulockers", null);
__decorate([
    (0, common_1.Get)('filters'),
    (0, swagger_1.ApiOperation)({
        summary: "Filtros disponíveis",
        description: "Retorna os filtros e ordenações disponíveis para consulta.",
    }),
    (0, swagger_1.ApiOkResponse)({
        description: "Filtros retornados com sucesso.",
    }),
    (0, swagger_1.ApiBadRequestResponse)({
        description: "Erro ao buscar filtros.",
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ModulockerController.prototype, "handleFilters", null);
__decorate([
    (0, common_1.Put)(),
    (0, swagger_1.ApiOperation)({
        summary: "Atualizar Modulocker",
        description: "Atualiza os dados do Modulocker no contexto da aplicação.",
    }),
    (0, swagger_1.ApiBody)({
        type: modulocker_update_dto_1.ModulockerUpdateDTO,
    }),
    (0, swagger_1.ApiOkResponse)({
        description: "Registro atualizado com sucesso.",
    }),
    (0, swagger_1.ApiBadRequestResponse)({
        description: "Erro ao atualizar registro.",
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [modulocker_update_dto_1.ModulockerUpdateDTO]),
    __metadata("design:returntype", Promise)
], ModulockerController.prototype, "handleUpdateDescription", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({
        summary: "Inserir Modulocker",
        description: "Cria um novo Modulocker.",
    }),
    (0, swagger_1.ApiBody)({
        type: modulocker_insert_dto_1.ModulockerInsertDTO,
    }),
    (0, swagger_1.ApiOkResponse)({
        description: "Registro criado com sucesso.",
    }),
    (0, swagger_1.ApiBadRequestResponse)({
        description: "Erro ao inserir registro.",
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [modulocker_insert_dto_1.ModulockerInsertDTO]),
    __metadata("design:returntype", Promise)
], ModulockerController.prototype, "handleInsertModulockers", null);
__decorate([
    (0, common_1.Patch)(),
    (0, swagger_1.ApiOperation)({
        summary: "Atualização parcial",
        description: "Atualiza parcialmente os dados do Modulocker.",
    }),
    (0, swagger_1.ApiBody)({
        type: modulocker_update_dto_1.ModulockerPatchDTO,
    }),
    (0, swagger_1.ApiOkResponse)({
        description: "Registro atualizado com sucesso.",
    }),
    (0, swagger_1.ApiBadRequestResponse)({
        description: "Erro ao atualizar registro.",
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [modulocker_update_dto_1.ModulockerPatchDTO]),
    __metadata("design:returntype", Promise)
], ModulockerController.prototype, "handlePatchModulocker", null);
__decorate([
    (0, common_1.Delete)(':uuid'),
    (0, swagger_1.ApiOperation)({
        summary: "Excluir Modulocker",
        description: "Remove um Modulocker pelo UUID.",
    }),
    (0, swagger_1.ApiParam)({
        name: "uuid",
        example: "550E8400-E29B-41D4-A716-446655440000",
        description: "UUID do Modulocker",
    }),
    (0, swagger_1.ApiNoContentResponse)({
        description: "Registro removido com sucesso.",
    }),
    (0, swagger_1.ApiBadRequestResponse)({
        description: "Erro ao remover registro.",
    }),
    __param(0, (0, common_1.Param)('uuid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ModulockerController.prototype, "DeleteCondo", null);
__decorate([
    (0, common_1.Get)('keepAlive/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ModulockerController.prototype, "keepAliveMCM", null);
__decorate([
    (0, common_1.Get)(':uuid'),
    (0, swagger_1.ApiOperation)({
        summary: "Importa Modulocker",
        description: "Importa Modulocker pelo UUID.",
    }),
    (0, swagger_1.ApiParam)({
        name: "uuid",
        example: "550E8400-E29B-41D4-A716-446655440000",
        description: "UUID do Modulocker",
    }),
    (0, swagger_1.ApiNoContentResponse)({
        description: "Registro removido com sucesso.",
    }),
    (0, swagger_1.ApiBadRequestResponse)({
        description: "Erro ao remover registro.",
    }),
    __param(0, (0, common_1.Param)('uuid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ModulockerController.prototype, "importModulockerCondo", null);
exports.ModulockerController = ModulockerController = __decorate([
    (0, common_1.Controller)({
        path: "modulocker",
        version: '1'
    }),
    __metadata("design:paramtypes", [modulocker_service_1.ModulockerService])
], ModulockerController);
//# sourceMappingURL=modulocker-controller.controller.js.map