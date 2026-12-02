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
exports.AppBffManagerAccessService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
let AppBffManagerAccessService = class AppBffManagerAccessService {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async read(request) {
        const idUsuario = Number(request?.idUsuario);
        if (!idUsuario)
            return [];
        const rows = await this.dataSource.query(`
            SELECT DISTINCT
                A.IDUSUARIO, MCM.IDMCM,
                A.DIASEMANA, A.INICIO, A.FIM, F.GMT
            FROM MLUSUARIOADMACESSO A WITH(NOLOCK)
                JOIN MLGRUPOUSUARIO GRUS WITH(NOLOCK)
                    ON ( GRUS.IDGRUPOUSUARIO = A.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK)
                    ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE MD WITH(NOLOCK) ON ( UL.IDMODULE = MD.IDMODULE )
                JOIN MLMCM MCM WITH(NOLOCK) ON ( MD.IDMCM = MCM.IDMCM )
                LEFT JOIN MLENDERECO E WITH(NOLOCK)
                    ON ( E.IDENDERECO = MCM.IDENDERECO )
                LEFT JOIN MLCIDADE C WITH(NOLOCK) ON ( C.IDCIDADE = E.IDCIDADE )
                LEFT JOIN MLFUSOHORARIO F WITH(NOLOCK)
                    ON ( F.IDFUSOHORARIO = C.IDFUSOHORARIO )
            WHERE A.IDUSUARIO = @0
            ORDER BY MCM.IDMCM ASC, A.DIASEMANA ASC
        `, [idUsuario]);
        return (rows ?? []).map((row) => ({
            idUsuario: Number(row.IDUSUARIO),
            idMcm: Number(row.IDMCM),
            weekday: Number(row.DIASEMANA ?? 0),
            start: String(row.INICIO ?? ''),
            end: String(row.FIM ?? ''),
            gmt: Number(row.GMT ?? 0),
        }));
    }
};
exports.AppBffManagerAccessService = AppBffManagerAccessService;
exports.AppBffManagerAccessService = AppBffManagerAccessService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], AppBffManagerAccessService);
//# sourceMappingURL=app-bff-manager-access.service.js.map