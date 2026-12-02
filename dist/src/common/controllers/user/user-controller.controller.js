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
exports.UserController = void 0;
const common_1 = require("@nestjs/common");
const user_service_1 = require("../../services/delphi/user/user.service");
const usuario_dto_1 = require("./types/usuario.dto");
const usuarioUpdate_dto_1 = require("./types/usuarioUpdate.dto");
const swagger_1 = require("@nestjs/swagger");
let UserController = class UserController {
    constructor(userService) {
        this.userService = userService;
    }
    async handleInsertUser(dto) {
        try {
            const user = await this.userService.insertUserCondo(dto);
            return user;
        }
        catch (error) {
            throw new common_1.HttpException(error?.message ?? 'Erro ao executar a operação', error?.statusCode ?? error?.status ?? 400);
        }
    }
    async handleUpdateUser(dto) {
        try {
            const user = await this.userService.updateUserCondo(dto);
            return user;
        }
        catch (error) {
            const status = error?.statusCode || error?.status || 500;
            const message = error?.message || 'Erro interno ao executar a operação';
            throw new common_1.HttpException(message, status);
        }
    }
    async importUser(uuidInstall) {
        try {
            await this.userService.importUser(uuidInstall);
        }
        catch (error) {
            throw new common_1.HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400);
        }
    }
};
exports.UserController = UserController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({
        summary: "Inserir usuário",
        description: "Realiza a inclusão de um usuário.",
    }),
    (0, swagger_1.ApiBody)({
        type: usuario_dto_1.UsuarioInsertDTO,
        description: "Usuário para inclusão",
    }),
    (0, swagger_1.ApiCreatedResponse)({
        description: "Usuário inserido com sucesso.",
    }),
    (0, swagger_1.ApiBadRequestResponse)({
        description: "Erro ao processar inclusão.",
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [usuario_dto_1.UsuarioInsertDTO]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "handleInsertUser", null);
__decorate([
    (0, common_1.Patch)(),
    (0, swagger_1.ApiOperation)({
        summary: "Atualizar usuário",
        description: "Realiza a atualização de um usuário.",
    }),
    (0, swagger_1.ApiBody)({
        type: usuarioUpdate_dto_1.UsuarioUpdateDTO,
        description: "Usuário para atualização",
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: "Usuário atualizado com sucesso.",
    }),
    (0, swagger_1.ApiBadRequestResponse)({
        description: "Erro ao processar atualização.",
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [usuarioUpdate_dto_1.UsuarioUpdateDTO]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "handleUpdateUser", null);
__decorate([
    (0, common_1.Post)(':uuid'),
    (0, swagger_1.ApiOperation)({
        summary: "Importar usuários",
        description: "Realiza a importação de uma lista de usuários.",
    }),
    (0, swagger_1.ApiParam)({
        name: "uuid",
        example: "550E8400-E29B-41D4-A716-446655440000",
        description: "UUID do Modulocker",
    }),
    (0, swagger_1.ApiCreatedResponse)({
        description: "Usuários importados com sucesso.",
    }),
    (0, swagger_1.ApiBadRequestResponse)({
        description: "Erro ao processar importação de usuários.",
    }),
    __param(0, (0, common_1.Param)('uuid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "importUser", null);
exports.UserController = UserController = __decorate([
    (0, common_1.Controller)({
        path: "user",
        version: '1'
    }),
    __metadata("design:paramtypes", [user_service_1.UserService])
], UserController);
//# sourceMappingURL=user-controller.controller.js.map