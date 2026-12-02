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
exports.NotifMcmService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const MlMcm_entity_1 = require("../../../models/delphi/MlMcm/MlMcm.entity");
const list_and_count_service_1 = require("../../../../components/list-and-count/list-and-count.service");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const MlNotifMcm_entity_1 = require("../../../models/delphi/MlNotifMcm/MlNotifMcm.entity");
const appError_1 = require("../../../exceptions/appError");
const mssql_error_translators_1 = require("../../../../components/list-and-count/mssql-error-translators");
const utcDate_helper_1 = require("../../../helper/utcDate.helper");
let NotifMcmService = class NotifMcmService extends list_and_count_service_1.ListAndCountService {
    constructor(mlNotifMcmRepo, dataSource) {
        super();
        this.mlNotifMcmRepo = mlNotifMcmRepo;
        this.dataSource = dataSource;
        this.repository = mlNotifMcmRepo;
        this.entityClass = MlNotifMcm_entity_1.MlNotifMcm;
    }
    async insertNotifMcm(dto) {
        try {
            const boxResult = await this.dataSource.query(`
                SELECT B.IDBOX
                FROM MLBOX B WITH(NOLOCK) 
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( B.IDUNIDADELOGICA = UL.IDUNIDADELOGICA ) 
                JOIN MLMODULE M WITH(NOLOCK) ON ( UL.IDMODULE = M.IDMODULE ) 
                JOIN MLMCM MCM WITH(NOLOCK) ON ( M.IDMCM = MCM.IDMCM )
                WHERE B.TAG = @0 AND M.IDMCM = @1
            `, [dto.tag, dto.idMcm]);
            const box = boxResult.length > 0 ? boxResult[0] : null;
            const notifMcm = this.mlNotifMcmRepo.create({
                mcm: { idMcm: dto.idMcm },
                cdNotif: dto.cdNotif,
                tgNotif: dto.tgNotif,
                dtNotif: dto.dtNotif,
                msg: dto.msg || undefined,
                argNotif: dto.argNotif || undefined,
                dtComm: (0, utcDate_helper_1.getUtcDate)(),
                obj: dto.obj || undefined,
            });
            if (box) {
                notifMcm.box = { idBox: box.IDBOX };
            }
            await this.mlNotifMcmRepo.save(notifMcm);
        }
        catch (error) {
            if (error instanceof appError_1.AppError) {
                throw error;
            }
            const translatedError = mssql_error_translators_1.MssqlErrorTranslator.translate(error);
            throw new common_1.InternalServerErrorException(translatedError.message);
        }
    }
};
exports.NotifMcmService = NotifMcmService;
exports.NotifMcmService = NotifMcmService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(MlNotifMcm_entity_1.MlNotifMcm, database_con_names_1.DatabaseConnection.Legacy)),
    __param(1, (0, typeorm_1.InjectRepository)(MlMcm_entity_1.MlMcm, database_con_names_1.DatabaseConnection.Legacy)),
    __param(1, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.DataSource])
], NotifMcmService);
//# sourceMappingURL=notifMcm.service.js.map