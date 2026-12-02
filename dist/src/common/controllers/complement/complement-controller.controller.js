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
exports.ComplementController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const appError_1 = require("../../exceptions/appError");
const complement_service_1 = require("../../services/delphi/complement/complement.service");
let ComplementController = class ComplementController {
    constructor(complementService) {
        this.complementService = complementService;
    }
    async findByUuidTipoComplemento(uuidTipoComplemento) {
        try {
            const tipoComplemento = await this.complementService.findByUuidTipoComplemento(uuidTipoComplemento);
            return tipoComplemento;
        }
        catch (error) {
            if (error instanceof appError_1.AppError)
                throw error;
            if (error instanceof Error &&
                error.message === 'Tipo de complemento não encontrado') {
                throw new common_1.HttpException(error.message, common_1.HttpStatus.NOT_FOUND);
            }
            throw new common_1.HttpException('Erro interno ao processar a requisição', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async deleteTipoComplementoCondo(uuidTipoComplementoCondo) {
        try {
            await this.complementService.deleteTipoComplementoCondo(uuidTipoComplementoCondo);
        }
        catch (error) {
            if (error instanceof appError_1.AppError) {
                throw error;
            }
            throw new common_1.HttpException('Erro interno ao processar a requisição', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
};
exports.ComplementController = ComplementController;
__decorate([
    (0, common_1.Get)('tipo/:uuid'),
    __param(0, (0, common_1.Param)('uuid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ComplementController.prototype, "findByUuidTipoComplemento", null);
__decorate([
    (0, common_1.Delete)('condo/:uuid'),
    (0, swagger_1.ApiOperation)({
        summary: "Excluir Tipo de Complemento de um Condomínio",
        description: "Remove um Tipo de Complemento de um Condomínio pelo UUID.",
    }),
    (0, swagger_1.ApiParam)({
        name: "uuid",
        example: "550E8400-E29B-41D4-A716-446655440000",
        description: "UUID do Tipo de Complemento de um Condomínio",
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: "Tipo de Complemento de um Condomínio removido com sucesso.",
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: "Tipo de Complemento de um Condomínio não encontrado.",
    }),
    __param(0, (0, common_1.Param)('uuid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ComplementController.prototype, "deleteTipoComplementoCondo", null);
exports.ComplementController = ComplementController = __decorate([
    (0, common_1.Controller)({
        path: "complement",
        version: '1'
    }),
    __metadata("design:paramtypes", [complement_service_1.ComplementService])
], ComplementController);
//# sourceMappingURL=complement-controller.controller.js.map