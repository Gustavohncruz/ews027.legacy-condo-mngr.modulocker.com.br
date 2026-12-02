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
exports.AppBffPendingQuantityService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
let AppBffPendingQuantityService = class AppBffPendingQuantityService {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async read(idUsuario) {
        const rows = await this.dataSource.query(`
            SELECT COUNT(T.IDTRANSACAO) QTD, I.IDSITE
            FROM MLGRUPOUSUARIO G WITH(NOLOCK)
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK)
                    ON GU.IDGRUPOUSUARIO = G.IDGRUPOUSUARIO AND GU.IDUSUARIO = @0
                   AND ISNULL(GU.FLUSERADM, 0) = 1 AND ISNULL(GU.STUSUARIO, 0) = 0
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON G.IDUNIDADELOGICA = UL.IDUNIDADELOGICA
                JOIN MLMODULE MO WITH(NOLOCK) ON MO.IDMODULE = UL.IDMODULE
                JOIN MLMCM M WITH(NOLOCK) ON M.IDMCM = MO.IDMCM
                JOIN MLINSTALL I WITH(NOLOCK) ON ( M.IDINSTALL = I.IDINSTALL )
                JOIN MLLOCACAO L WITH(NOLOCK) ON L.IDMCM = M.IDMCM
                LEFT JOIN MLTRANSACAO T WITH(NOLOCK)
                    ON L.IDTRANSACAO = T.IDTRANSACAO AND ISNULL(T.STTRANSACAO, 0) IN ( 7, 8 )
            GROUP BY I.IDSITE
            ORDER BY I.IDSITE
        `, [idUsuario]);
        return (rows ?? []).map((row) => ({
            siteId: String(row.IDSITE ?? ''),
            quantity: Number(row.QTD ?? 0),
        }));
    }
};
exports.AppBffPendingQuantityService = AppBffPendingQuantityService;
exports.AppBffPendingQuantityService = AppBffPendingQuantityService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], AppBffPendingQuantityService);
//# sourceMappingURL=app-bff-pending-quantity.service.js.map