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
exports.ComplementDefaultController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const appError_1 = require("../../exceptions/appError");
const complementDefault_service_1 = require("../../services/delphi/complementDefault/complementDefault.service");
const complementDefault_insert_dto_1 = require("./types/complementDefault-insert.dto");
let ComplementDefaultController = class ComplementDefaultController {
    constructor(complementDefautService) {
        this.complementDefautService = complementDefautService;
    }
    async InsertComplementDefaultModulocker(dto) {
        try {
            const modulocker = await this.complementDefautService.upsertComplementDefaultModulocker(dto);
            return modulocker;
        }
        catch (error) {
            throw new common_1.HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400);
        }
    }
    async deleteComplementDefaultModulocker(uuidMcm) {
        try {
            await this.complementDefautService.deleteComplementDefaultModulocker(uuidMcm);
        }
        catch (error) {
            if (error instanceof appError_1.AppError) {
                throw error;
            }
            throw new common_1.HttpException('Erro interno ao processar a requisição', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
};
exports.ComplementDefaultController = ComplementDefaultController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({
        summary: "Inserir Complemento padrão de um modulocker",
        description: "Cria um novo Complemento padrão de um modulocker.",
    }),
    (0, swagger_1.ApiBody)({
        type: complementDefault_insert_dto_1.ComplementDefaultInsertDTO,
    }),
    (0, swagger_1.ApiOkResponse)({
        description: "Registro criado com sucesso.",
    }),
    (0, swagger_1.ApiBadRequestResponse)({
        description: "Erro ao inserir registro.",
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [complementDefault_insert_dto_1.ComplementDefaultInsertDTO]),
    __metadata("design:returntype", Promise)
], ComplementDefaultController.prototype, "InsertComplementDefaultModulocker", null);
__decorate([
    (0, common_1.Delete)('modulocker/:uuid'),
    (0, swagger_1.ApiOperation)({
        summary: "Excluir Complemento padrão de um modulocker",
        description: "Remove um Complemento padrão de um modulocker pelo UUID.",
    }),
    (0, swagger_1.ApiParam)({
        name: "uuid",
        example: "550E8400-E29B-41D4-A716-446655440000",
        description: "UUID do Complemento padrão de um modulocker",
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: "Complemento padrão de um modulocker removido com sucesso.",
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: "Complemento padrão de um modulocker não encontrado.",
    }),
    __param(0, (0, common_1.Param)('uuid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ComplementDefaultController.prototype, "deleteComplementDefaultModulocker", null);
exports.ComplementDefaultController = ComplementDefaultController = __decorate([
    (0, common_1.Controller)({
        path: "complementdefault",
        version: '1'
    }),
    __metadata("design:paramtypes", [complementDefault_service_1.ComplementDefaultService])
], ComplementDefaultController);
//# sourceMappingURL=complementDefault-controller.controller.js.map