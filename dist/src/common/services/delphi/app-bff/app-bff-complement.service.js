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
exports.AppBffComplementService = exports.ComplementStandardEmptyError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
class ComplementStandardEmptyError extends Error {
}
exports.ComplementStandardEmptyError = ComplementStandardEmptyError;
let AppBffComplementService = class AppBffComplementService {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async readStandard(idMcm) {
        const rows = await this.dataSource.query(`
            SELECT INS.IDSITE, MP.UUIDMCM_COMPLEMENTOPADRAO, MP.VLCOMPLEMENTO,
                   MP.SOMENTENUMERO, TC.DSCOMPLEMENTO, TC.UUIDTIPOCOMPLEMENTO
            FROM MLMCM_COMPLEMENTOPADRAO MP WITH(NOLOCK)
                JOIN MLMCM M WITH(NOLOCK) ON MP.IDENDERECO = M.IDENDERECO
                JOIN MLINSTALL INS WITH(NOLOCK) ON ( INS.IDINSTALL = M.IDINSTALL )
                JOIN MLTIPOCOMPLEMENTO TC WITH(NOLOCK) ON TC.IDTIPOCOMPLEMENTO = MP.IDTIPOCOMPLEMENTO
            WHERE M.IDMCM = @0
            ORDER BY MP.IDENDERECO, MP.ORDEM, MP.VLCOMPLEMENTO
        `, [idMcm]);
        if (!rows?.length)
            throw new ComplementStandardEmptyError('Nenhum complemento padrao cadastrado');
        const kinds = [];
        for (const row of rows) {
            const kindId = this.withoutBraces(row.UUIDTIPOCOMPLEMENTO);
            const onlyNumber = Number(row.SOMENTENUMERO ?? 0);
            let kind = kinds[kinds.length - 1];
            if (!kind || kind.kindId !== kindId) {
                kind = {
                    kindId,
                    label: row.DSCOMPLEMENTO ?? '',
                    onlyNumber,
                    values: [],
                };
                kinds.push(kind);
            }
            if (onlyNumber === 0) {
                kind.values.push({
                    valueId: this.withoutBraces(row.UUIDMCM_COMPLEMENTOPADRAO),
                    value: row.VLCOMPLEMENTO ?? '',
                });
            }
        }
        return { idSite: rows[0].IDSITE ?? '', kinds };
    }
    withoutBraces(value) {
        if (!value)
            return '';
        return value.startsWith('{') && value.endsWith('}')
            ? value.slice(1, -1)
            : value;
    }
};
exports.AppBffComplementService = AppBffComplementService;
exports.AppBffComplementService = AppBffComplementService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], AppBffComplementService);
//# sourceMappingURL=app-bff-complement.service.js.map