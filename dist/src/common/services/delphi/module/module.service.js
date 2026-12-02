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
exports.ModuleService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const list_and_count_service_1 = require("../../../../components/list-and-count/list-and-count.service");
const mssql_error_translators_1 = require("../../../../components/list-and-count/mssql-error-translators");
const typeorm_2 = require("typeorm");
const Modulocker_entity_1 = require("../../../models/delphi/MlMcm/Modulocker.entity");
const condo_entity_1 = require("../../../models/delphi/Condo/condo.entity");
const MlOwner_entity_1 = require("../../../models/delphi/MlOwner/MlOwner.entity");
const database_con_names_1 = require("../../../constants/database-con-names");
const MlModule_entity_1 = require("../../../models/delphi/MlModule/MlModule.entity");
const MlUnidadelogica_entity_1 = require("../../../models/delphi/MlUnidadeLogica/MlUnidadelogica.entity");
const MlBox_entity_1 = require("../../../models/delphi/MlBox/MlBox.entity");
const MlTemplateBoxDetail_entity_1 = require("../../../models/delphi/MlTemplateBoxDetail/MlTemplateBoxDetail.entity");
const MlOwnerUnidadeLogica_entity_1 = require("../../../models/delphi/MlOwnerUnidadeLogica/MlOwnerUnidadeLogica.entity");
const appError_1 = require("../../../exceptions/appError");
const box_helper_1 = require("../../../helper/box.helper");
let ModuleService = class ModuleService extends list_and_count_service_1.ListAndCountService {
    constructor(mlInstallRepo, mlOwnerRepo, mlTemplateBoxDetailRepo, dataSource) {
        super();
        this.mlInstallRepo = mlInstallRepo;
        this.mlOwnerRepo = mlOwnerRepo;
        this.mlTemplateBoxDetailRepo = mlTemplateBoxDetailRepo;
        this.dataSource = dataSource;
        this.entityClass = MlModule_entity_1.MlModule;
        this.relations = [];
    }
    async insertModule(dto) {
        return await this.dataSource.transaction(async (manager) => {
            try {
                const mcm = await manager.findOne(Modulocker_entity_1.Modulocker, {
                    where: {
                        snMcm: dto.snMcm,
                    }
                });
                if (mcm === undefined || mcm === null)
                    throw new appError_1.AppError('Modulocker inválido', 400);
                const qtdeModulo = await manager.find(MlModule_entity_1.MlModule, {
                    where: {
                        idMcm: mcm.idMcm,
                    }
                });
                const installMcm = await manager.findOne(condo_entity_1.MlInstall, {
                    where: { idx: mcm.idInstall }
                });
                if (!installMcm)
                    throw new appError_1.AppError('Site inválido', 400);
                const blocosDeBoxes = [];
                let blocoAtual = [];
                for (const box of dto.box) {
                    if (box.slot === 0 && blocoAtual.length > 0) {
                        blocosDeBoxes.push(blocoAtual);
                        blocoAtual = [];
                    }
                    if (box.tag === 65535) {
                        box.tag = 255;
                    }
                    blocoAtual.push(box);
                }
                if (blocoAtual.length > 0) {
                    blocosDeBoxes.push(blocoAtual);
                }
                let firstIdUnidadeLogica = 0;
                const modulosCriados = [];
                for (const [index, bloco] of blocosDeBoxes.entries()) {
                    const jsonBoxParams = JSON.stringify(bloco);
                    let templateBoxResult = await manager.query(`EXEC dbo.sp_BuscarTemplateBox @JsonPares = @0`, [jsonBoxParams]);
                    if (!templateBoxResult || templateBoxResult.length === 0) {
                        templateBoxResult = await manager.query(`EXEC dbo.sp_InserirTemplateBox @JsonPares = @0`, [jsonBoxParams]);
                    }
                    const module = new MlModule_entity_1.MlModule();
                    module.idTemplateBox = templateBoxResult[0].IDTEMPLATEBOX;
                    module.idMcm = mcm.idMcm;
                    module.nrOrder = index + (qtdeModulo.length + 1);
                    module.bridgeAddr = index + (qtdeModulo.length + 1);
                    module.bridgeUid = 0;
                    module.dsModule = 'MODULO ' + (index + (qtdeModulo.length + 1));
                    const moduleSalvo = await manager.save(module);
                    await manager.update(MlModule_entity_1.MlModule, moduleSalvo.idModule, {
                        snModule: moduleSalvo.idModule.toString()
                    });
                    const unidadeLogica = new MlUnidadelogica_entity_1.MlUnidadeLogica();
                    unidadeLogica.idModule = moduleSalvo.idModule;
                    unidadeLogica.dsUnidade = mcm.dsMcm?.toUpperCase() ?? '';
                    unidadeLogica.idModeloNegocio = 1;
                    const unidadeLogicaSalvo = await manager.save(unidadeLogica);
                    modulosCriados.push({
                        dsModule: moduleSalvo.dsModule,
                        uuidUnidadeLogica: unidadeLogicaSalvo.uuidUnidadeLogica
                    });
                    const ownerUnidadeLogica = new MlOwnerUnidadeLogica_entity_1.MlOwnerUnidadeLogica();
                    ownerUnidadeLogica.idOwner = installMcm.idOwner;
                    ownerUnidadeLogica.idUnidadeLogica = unidadeLogicaSalvo.idUnidadeLogica;
                    await manager.save(ownerUnidadeLogica);
                    if (firstIdUnidadeLogica === 0) {
                        firstIdUnidadeLogica = unidadeLogicaSalvo.idUnidadeLogica;
                    }
                    const TemplateBoxDetails = await manager.find(MlTemplateBoxDetail_entity_1.MlTemplateBoxDetail, {
                        where: {
                            idTemplateBox: templateBoxResult[0].IDTEMPLATEBOX,
                        },
                        order: { ordem: 'ASC' }
                    });
                    if (TemplateBoxDetails.length !== bloco.length) {
                        throw new Error(`Template ${templateBoxResult[0].IDTEMPLATEBOX} tem ${TemplateBoxDetails.length} box(es) e o bloco tem ${bloco.length}`);
                    }
                    const boxesParaSalvar = [];
                    for (const [count, templateDetail] of TemplateBoxDetails.entries()) {
                        const { isThermal, isHandi, isRegularReservable, tag } = bloco[count];
                        const { idTamanhoBox, linha, coluna, ordem, idTemplateBoxDetail } = templateDetail;
                        const boxMcm = new MlBox_entity_1.MlBox();
                        boxMcm.idParametro = (0, box_helper_1.determinarIdParametro)(isThermal, isHandi, isRegularReservable);
                        boxMcm.idUnidadeLogica = unidadeLogicaSalvo.idUnidadeLogica;
                        boxMcm.idTamanhoBox = idTamanhoBox;
                        boxMcm.situacao = 0;
                        boxMcm.linha = linha;
                        boxMcm.coluna = coluna;
                        boxMcm.numero = ordem;
                        boxMcm.channel = 0;
                        boxMcm.idTemplateBoxDetail = idTemplateBoxDetail;
                        boxMcm.tag = tag;
                        boxesParaSalvar.push(boxMcm);
                    }
                    if (boxesParaSalvar.length > 0) {
                        await manager.save(boxesParaSalvar);
                    }
                }
                return {
                    ...dto,
                    uuidMcm: mcm.uuidMcm,
                    box: modulosCriados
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
    async deleteModule(uuidUnidadeLogica) {
        try {
            await this.dataSource.query(`EXEC dbo.sp_DeletarModulo @uuidUnidadeLogica = @0`, [uuidUnidadeLogica]);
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
exports.ModuleService = ModuleService;
exports.ModuleService = ModuleService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(condo_entity_1.MlInstall, database_con_names_1.DatabaseConnection.Legacy)),
    __param(1, (0, typeorm_1.InjectRepository)(MlOwner_entity_1.MlOwner, database_con_names_1.DatabaseConnection.Legacy)),
    __param(2, (0, typeorm_1.InjectRepository)(MlTemplateBoxDetail_entity_1.MlTemplateBoxDetail, database_con_names_1.DatabaseConnection.Legacy)),
    __param(3, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], ModuleService);
//# sourceMappingURL=module.service.js.map