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
exports.ComplementDefaultService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const list_and_count_service_1 = require("../../../../components/list-and-count/list-and-count.service");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const appError_1 = require("../../../exceptions/appError");
const mssql_error_translators_1 = require("../../../../components/list-and-count/mssql-error-translators");
const MlMcmComplementoPadrao_entity_1 = require("../../../models/delphi/MlMcmComplementoPadrao/MlMcmComplementoPadrao.entity");
const Modulocker_entity_1 = require("../../../models/delphi/MlMcm/Modulocker.entity");
const MlOwnerMlTipoComplemento_entity_1 = require("../../../models/delphi/MlOwnerMlTipoComplemento/MlOwnerMlTipoComplemento.entity");
const MlMcm_entity_1 = require("../../../models/delphi/MlMcm/MlMcm.entity");
const uuid_compare_helper_1 = require("../../../helper/uuid-compare.helper");
let ComplementDefaultService = class ComplementDefaultService extends list_and_count_service_1.ListAndCountService {
    constructor(dataSource) {
        super();
        this.dataSource = dataSource;
        this.entityClass = MlMcmComplementoPadrao_entity_1.MlMcmComplementoPadrao;
        this.relations = [];
    }
    async upsertComplementDefaultModulocker(dto) {
        return await this.dataSource.transaction(async (manager) => {
            try {
                const mcm = await manager.findOne(MlMcm_entity_1.MlMcm, {
                    where: {
                        snMcm: dto.snMcm,
                    },
                    relations: [
                        'endereco'
                    ]
                });
                if (mcm === undefined || mcm === null)
                    throw new appError_1.AppError('Modulocker inválido', 400);
                if (dto.complementoPadrao === undefined || dto.complementoPadrao === null)
                    throw new appError_1.AppError('Nenhum complemento informado', 400);
                await manager.delete(MlMcmComplementoPadrao_entity_1.MlMcmComplementoPadrao, { endereco: mcm.endereco });
                if (dto.complementoPadrao && dto.complementoPadrao.length > 0) {
                    const uuidsEnviados = dto.complementoPadrao.map(comp => comp.uuidTipoComplemento);
                    const tiposCompEmMemoria = await manager.find(MlOwnerMlTipoComplemento_entity_1.MlOwnerMlTipoComplemento, {
                        where: { uuidTipoComplemento: (0, typeorm_2.In)(uuidsEnviados) },
                        relations: [
                            'tipoComplemento'
                        ]
                    });
                    const complementosPadraoToSave = [];
                    for (const [index, comp] of dto.complementoPadrao.entries()) {
                        const tipoComp = tiposCompEmMemoria.find(t => (0, uuid_compare_helper_1.uuidEquals)(t.uuidTipoComplemento, comp.uuidTipoComplemento));
                        if (!tipoComp) {
                            throw new appError_1.AppError(`Tipo de complemento não encontrado: ${comp.uuidTipoComplemento}`, 400);
                        }
                        const compPadrao = new MlMcmComplementoPadrao_entity_1.MlMcmComplementoPadrao();
                        compPadrao.value = comp.vlcomplemento;
                        compPadrao.endereco = mcm.endereco;
                        compPadrao.tipoComplemento = tipoComp.tipoComplemento;
                        complementosPadraoToSave.push(compPadrao);
                    }
                    if (complementosPadraoToSave.length > 0) {
                        await manager.save(complementosPadraoToSave);
                    }
                }
                return {
                    ...dto,
                    complementoPadrao: dto.complementoPadrao
                };
            }
            catch (error) {
                if (error instanceof appError_1.AppError) {
                    throw error;
                }
                const message = mssql_error_translators_1.MssqlErrorTranslator.translate(error);
                throw new Error(message.message);
            }
        });
    }
    async deleteComplementDefaultModulocker(uuidMcm) {
        try {
            if (!uuidMcm) {
                throw new appError_1.AppError('UUID Modulocker não informado');
            }
            const mcm = await this.dataSource.manager.findOne(Modulocker_entity_1.Modulocker, {
                where: {
                    uuidMcm: uuidMcm,
                }
            });
            if (!mcm) {
                throw new appError_1.AppError('Modulocker não encontrado');
            }
            await this.dataSource.query(`DELETE FROM MLMCM_COMPLEMENTOPADRAO WHERE IDENDERECO = @0`, [mcm.idEndereco]);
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
exports.ComplementDefaultService = ComplementDefaultService;
exports.ComplementDefaultService = ComplementDefaultService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], ComplementDefaultService);
//# sourceMappingURL=complementDefault.service.js.map