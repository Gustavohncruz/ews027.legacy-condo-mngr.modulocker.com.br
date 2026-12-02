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
var AppBffManagerPasswordService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppBffManagerPasswordService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
let AppBffManagerPasswordService = AppBffManagerPasswordService_1 = class AppBffManagerPasswordService {
    constructor(dataSource) {
        this.dataSource = dataSource;
        this.logger = new common_1.Logger(AppBffManagerPasswordService_1.name);
    }
    async has(idUsuario) {
        const [row] = await this.dataSource.query(`SELECT SENHA FROM MLUSUARIO WITH(NOLOCK) WHERE IDUSUARIO = @0`, [idUsuario]) ?? [];
        return !!String(row?.SENHA ?? '').trim();
    }
    async save(idUsuario, password) {
        const rows = await this.dataSource.query(`SELECT IDUSUARIO FROM MLUSUARIO WITH(NOLOCK) WHERE IDUSUARIO = @0`, [idUsuario]);
        if (!rows?.length)
            return false;
        await this.dataSource.query(`
            UPDATE MLUSUARIO
            SET SENHA = @1, IDUSUARIOREST = @0, IDREST = 2
            WHERE IDUSUARIO = @0
        `, [idUsuario, password]);
        this.logger.log(`Senha de gestao gravada para o usuario ${idUsuario}`);
        return true;
    }
    async login(idUsuario, password) {
        const [usuario] = await this.dataSource.query(`SELECT IDUSUARIO FROM MLUSUARIO WITH(NOLOCK) WHERE IDUSUARIO = @0 AND SENHA = @1`, [idUsuario, password]) ?? [];
        if (!usuario)
            return undefined;
        const rows = await this.dataSource.query(`
            SELECT M.IDMCM
            FROM MLGRUPOUSUARIO_MLUSUARIO UGRU WITH(NOLOCK)
                JOIN MLGRUPOUSUARIO GRU WITH(NOLOCK) ON ( UGRU.IDGRUPOUSUARIO = GRU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDUNIDADELOGICA = GRU.IDUNIDADELOGICA )
                JOIN MLMODULE M WITH(NOLOCK) ON ( M.IDMODULE = UL.IDMODULE )
            WHERE UGRU.IDUSUARIO = @0
        `, [idUsuario]);
        const mcmIds = [...new Set((rows ?? [])
                .map((row) => Number(row.IDMCM))
                .filter((id) => !!id))];
        return { userId: String(idUsuario), mcmIds };
    }
};
exports.AppBffManagerPasswordService = AppBffManagerPasswordService;
exports.AppBffManagerPasswordService = AppBffManagerPasswordService = AppBffManagerPasswordService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], AppBffManagerPasswordService);
//# sourceMappingURL=app-bff-manager-password.service.js.map