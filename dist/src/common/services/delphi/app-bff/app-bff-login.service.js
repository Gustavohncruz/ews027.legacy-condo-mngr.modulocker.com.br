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
var AppBffLoginService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppBffLoginService = exports.AppLoginDeniedError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const crypto_1 = require("crypto");
const database_con_names_1 = require("../../../constants/database-con-names");
class AppLoginDeniedError extends Error {
}
exports.AppLoginDeniedError = AppLoginDeniedError;
let AppBffLoginService = AppBffLoginService_1 = class AppBffLoginService {
    constructor(dataSource) {
        this.dataSource = dataSource;
        this.logger = new common_1.Logger(AppBffLoginService_1.name);
    }
    async login(request) {
        if (!request?.username || !request?.password)
            throw new AppLoginDeniedError('Credencial incompleta');
        const rows = request.newUser
            ? await this.dataSource.query(`SELECT IDUSUARIO, TELEFONE FROM MLUSUARIO WHERE TELEFONE = @0 AND ADDTOKEN = @1`, [request.password, request.username])
            : await this.dataSource.query(`SELECT IDUSUARIO, TELEFONE FROM MLUSUARIO WHERE IDUSUARIO = @0 AND GUID = @1`, [Number(request.password), request.username]);
        if (!rows?.length)
            throw new AppLoginDeniedError('Credencial invalida');
        return {
            idUsuario: Number(rows[0].IDUSUARIO),
            phone: rows[0].TELEFONE ?? '',
        };
    }
    async renewGuid(idUsuario) {
        const rows = await this.dataSource.query(`SELECT IDUSUARIO FROM MLUSUARIO WHERE IDUSUARIO = @0`, [idUsuario]);
        if (!rows?.length)
            throw new AppLoginDeniedError('Usuario nao localizado');
        const guid = (0, crypto_1.randomBytes)(32).toString('hex');
        await this.dataSource.query(`UPDATE MLUSUARIO SET GUID = @0, IDUSUARIOREST = @1, IDREST = 2 WHERE IDUSUARIO = @1`, [guid, idUsuario]);
        this.logger.log(`Chave de dados renovada para o usuario ${idUsuario}`);
        return { guid };
    }
};
exports.AppBffLoginService = AppBffLoginService;
exports.AppBffLoginService = AppBffLoginService = AppBffLoginService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], AppBffLoginService);
//# sourceMappingURL=app-bff-login.service.js.map