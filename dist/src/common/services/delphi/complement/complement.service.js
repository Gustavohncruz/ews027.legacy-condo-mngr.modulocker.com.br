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
exports.ComplementService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const list_and_count_service_1 = require("../../../../components/list-and-count/list-and-count.service");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const MlComplemento_entity_1 = require("../../../models/delphi/MlComplemento/MlComplemento.entity");
const MlTipoComplemento_entity_1 = require("../../../models/delphi/MlTipoComplemento/MlTipoComplemento.entity");
const appError_1 = require("../../../exceptions/appError");
const mssql_error_translators_1 = require("../../../../components/list-and-count/mssql-error-translators");
let ComplementService = class ComplementService extends list_and_count_service_1.ListAndCountService {
    constructor(mlComplementoRepo, mlTipoComplementoRepo, dataSource) {
        super();
        this.mlComplementoRepo = mlComplementoRepo;
        this.mlTipoComplementoRepo = mlTipoComplementoRepo;
        this.dataSource = dataSource;
        this.repository = mlComplementoRepo;
        this.entityClass = MlComplemento_entity_1.MlComplemento;
        this.relations = [];
    }
    async findByUuidTipoComplemento(uuidTipoComplemento) {
        let tipoComplemento = await this.mlTipoComplementoRepo.findOne({
            where: {
                uuidTipoComplemento: uuidTipoComplemento
            }
        });
        if (!tipoComplemento)
            throw new appError_1.AppError('Tipo de complemento não encontrado');
        return tipoComplemento;
    }
    async deleteTipoComplementoCondo(uuidTipoComplementoCondo) {
        try {
            if (!uuidTipoComplementoCondo) {
                throw new appError_1.AppError('UUID Tipo Complemento não informado');
            }
            await this.dataSource.query(`DELETE FROM MLOWNER_MLTIPOCOMPLEMENTO WHERE UUIDTIPOCOMPLEMENTO = @0`, [uuidTipoComplementoCondo]);
        }
        catch (error) {
            if (error instanceof appError_1.AppError) {
                throw error;
            }
            const message = mssql_error_translators_1.MssqlErrorTranslator.translate(error);
            throw new Error(message.message);
        }
    }
};
exports.ComplementService = ComplementService;
exports.ComplementService = ComplementService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(MlComplemento_entity_1.MlComplemento, database_con_names_1.DatabaseConnection.Legacy)),
    __param(1, (0, typeorm_1.InjectRepository)(MlTipoComplemento_entity_1.MlTipoComplemento, database_con_names_1.DatabaseConnection.Legacy)),
    __param(2, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], ComplementService);
//# sourceMappingURL=complement.service.js.map