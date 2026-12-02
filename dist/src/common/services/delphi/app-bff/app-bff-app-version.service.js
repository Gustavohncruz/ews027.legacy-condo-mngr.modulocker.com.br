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
var AppBffAppVersionService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppBffAppVersionService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const app_bff_read_interface_1 = require("../../../../components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface");
let AppBffAppVersionService = AppBffAppVersionService_1 = class AppBffAppVersionService {
    constructor(dataSource) {
        this.dataSource = dataSource;
        this.logger = new common_1.Logger(AppBffAppVersionService_1.name);
    }
    async readAppVersion(request) {
        const keys = AppBffAppVersionService_1.keys[request.platform]
            ?? AppBffAppVersionService_1.keys[app_bff_read_interface_1.AppBffAppPlatform.Android];
        const [version, required] = await Promise.all([
            this.parameter(keys.version),
            this.parameter(keys.required),
        ]);
        return {
            buildNumber: version ?? '',
            updateRequired: Number(required ?? 0) > 0,
        };
    }
    async saveUserVersion(request) {
        const userId = Number(request.userId);
        await this.dataSource.query(`
            UPDATE MLUSUARIO
               SET APPVERSION = @1, IDUSUARIOREST = @0, IDREST = @2
             WHERE IDUSUARIO = @0
        `, [userId, request.version, AppBffAppVersionService_1.REST_SOURCE_APP]);
    }
    async parameter(key) {
        const rows = await this.dataSource.query(`SELECT VALOR FROM MLPARAME WHERE CHAVE = @0`, [key]);
        if (!rows?.length) {
            this.logger.warn(`Parametro ${key} nao encontrado no MLPARAME`);
            return undefined;
        }
        return rows[0].VALOR == null ? undefined : String(rows[0].VALOR);
    }
};
exports.AppBffAppVersionService = AppBffAppVersionService;
AppBffAppVersionService.keys = {
    [app_bff_read_interface_1.AppBffAppPlatform.Ios]: {
        version: 'VERSAO IOS',
        required: 'ATUALIZACAO APP IOS REQUERIDA',
    },
    [app_bff_read_interface_1.AppBffAppPlatform.Android]: {
        version: 'VERSAO ANDROID',
        required: 'ATUALIZACAO APP ANDROID REQUERIDA',
    },
};
AppBffAppVersionService.REST_SOURCE_APP = 2;
exports.AppBffAppVersionService = AppBffAppVersionService = AppBffAppVersionService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], AppBffAppVersionService);
//# sourceMappingURL=app-bff-app-version.service.js.map