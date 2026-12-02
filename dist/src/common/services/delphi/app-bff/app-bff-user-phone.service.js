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
var AppBffUserPhoneService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppBffUserPhoneService = exports.AppUserPhoneUnknownError = exports.AppUserPhoneRefusedError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
class AppUserPhoneRefusedError extends Error {
}
exports.AppUserPhoneRefusedError = AppUserPhoneRefusedError;
class AppUserPhoneUnknownError extends Error {
}
exports.AppUserPhoneUnknownError = AppUserPhoneUnknownError;
let AppBffUserPhoneService = AppBffUserPhoneService_1 = class AppBffUserPhoneService {
    constructor(dataSource) {
        this.dataSource = dataSource;
        this.logger = new common_1.Logger(AppBffUserPhoneService_1.name);
    }
    async changePhone(request) {
        const phone = (request?.phone ?? '').replace(/\D/g, '');
        if (phone.length < AppBffUserPhoneService_1.MIN_PHONE_LENGTH)
            throw new AppUserPhoneRefusedError('Telefone Invalido');
        const idUsuario = Number(request?.idUsuario);
        if (!idUsuario)
            throw new AppUserPhoneRefusedError('Usuario nao informado.');
        const atual = await this.currentPhone(idUsuario);
        if (atual !== phone)
            await this.assertFree(phone, idUsuario);
        await this.dataSource.query(`
            UPDATE MLUSUARIO
            SET TELEFONE = @0, IDUSUARIOREST = @1, IDREST = 2
            WHERE IDUSUARIO = @1
        `, [phone, idUsuario]);
        this.logger.log(`Telefone do morador ${idUsuario} trocado pelo app`);
        return { idUsuario };
    }
    async currentPhone(idUsuario) {
        const rows = await this.dataSource.query(`SELECT IDUSUARIO, TELEFONE FROM MLUSUARIO WHERE IDUSUARIO = @0`, [idUsuario]);
        if (!rows?.length)
            throw new AppUserPhoneUnknownError('Usuario nao localizado.');
        return String(rows[0].TELEFONE ?? '');
    }
    async assertFree(phone, idUsuario) {
        const rows = await this.dataSource.query(`
            SELECT TOP 1 IDUSUARIO FROM MLUSUARIO
            WHERE TELEFONE = @0 AND IDUSUARIO <> @1 AND NMUSUARIO IS NOT NULL
        `, [phone, idUsuario]);
        if (rows?.length)
            throw new AppUserPhoneRefusedError('Telefone ja e de outro morador');
    }
};
exports.AppBffUserPhoneService = AppBffUserPhoneService;
AppBffUserPhoneService.MIN_PHONE_LENGTH = 10;
exports.AppBffUserPhoneService = AppBffUserPhoneService = AppBffUserPhoneService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], AppBffUserPhoneService);
//# sourceMappingURL=app-bff-user-phone.service.js.map