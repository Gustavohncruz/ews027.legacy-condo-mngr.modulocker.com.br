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
exports.AppBffEmptyBoxesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
let AppBffEmptyBoxesService = class AppBffEmptyBoxesService {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async read(siteId) {
        const rows = await this.dataSource.query(`
            SELECT I.IDSITE, I.DSINSTALL, MCM.IDMCM, MCM.DSMCM, B.IDBOX, B.TAG, TB.DESCRICAO
            FROM MLBOX B WITH(NOLOCK)
                JOIN MLTAMANHOBOX TB WITH(NOLOCK) ON ( B.IDTAMANHOBOX = TB.IDTAMANHOBOX )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( B.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE M WITH(NOLOCK) ON ( UL.IDMODULE = M.IDMODULE )
                JOIN MLMCM MCM WITH(NOLOCK) ON ( MCM.IDMCM = M.IDMCM )
                JOIN MLINSTALL I WITH(NOLOCK) ON ( MCM.IDINSTALL = I.IDINSTALL )
                LEFT JOIN MLLOCACAO L WITH(NOLOCK)
                    ON ( L.IDBOX = B.IDBOX AND L.DHFIM IS NULL )
            WHERE I.IDSITE = @0 AND L.IDLOCACAO IS NULL
            ORDER BY MCM.DSMCM, B.TAG
        `, [siteId]);
        return (rows ?? []).map((row) => ({
            siteId: String(row.IDSITE ?? ''),
            siteName: String(row.DSINSTALL ?? ''),
            mcmRef: String(row.IDMCM ?? ''),
            mcmName: String(row.DSMCM ?? ''),
            boxId: String(row.IDBOX ?? ''),
            tag: Number(row.TAG ?? 0),
            sizeLabel: String(row.DESCRICAO ?? ''),
        }));
    }
};
exports.AppBffEmptyBoxesService = AppBffEmptyBoxesService;
exports.AppBffEmptyBoxesService = AppBffEmptyBoxesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], AppBffEmptyBoxesService);
//# sourceMappingURL=app-bff-empty-boxes.service.js.map