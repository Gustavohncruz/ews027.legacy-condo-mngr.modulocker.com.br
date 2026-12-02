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
exports.UserService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const MlMcm_entity_1 = require("../../../models/delphi/MlMcm/MlMcm.entity");
const list_and_count_service_1 = require("../../../../components/list-and-count/list-and-count.service");
const mssql_error_translators_1 = require("../../../../components/list-and-count/mssql-error-translators");
const typeorm_2 = require("typeorm");
const MlEndereco_entity_1 = require("../../../models/delphi/MlEndereco/MlEndereco.entity");
const MlCidade_entity_1 = require("../../../models/delphi/MlEndereco/MlCidade.entity");
const condo_entity_1 = require("../../../models/delphi/Condo/condo.entity");
const MlOwner_entity_1 = require("../../../models/delphi/MlOwner/MlOwner.entity");
const database_con_names_1 = require("../../../constants/database-con-names");
const MlOwnerMlTipoComplemento_entity_1 = require("../../../models/delphi/MlOwnerMlTipoComplemento/MlOwnerMlTipoComplemento.entity");
const MlModule_entity_1 = require("../../../models/delphi/MlModule/MlModule.entity");
const MlUnidadelogica_entity_1 = require("../../../models/delphi/MlUnidadeLogica/MlUnidadelogica.entity");
const MlTemplateBoxDetail_entity_1 = require("../../../models/delphi/MlTemplateBoxDetail/MlTemplateBoxDetail.entity");
const MlGrupoUsuario_entity_1 = require("../../../models/delphi/MlGrupoUsuario/MlGrupoUsuario.entity");
const MlUsuario_entity_1 = require("../../../models/delphi/MlUsuario/MlUsuario.entity");
const MlGrupoUsuario_MlUsuario_entity_1 = require("../../../models/delphi/MlGrupoUsuario_MlUsuario/MlGrupoUsuario_MlUsuario.entity");
const MlUsuarioMlEndereco_entity_1 = require("../../../models/delphi/MlUsuarioMlEndereco/MlUsuarioMlEndereco.entity");
const MlComplemento_entity_1 = require("../../../models/delphi/MlComplemento/MlComplemento.entity");
const MlTipoComplemento_entity_1 = require("../../../models/delphi/MlTipoComplemento/MlTipoComplemento.entity");
const MlUsuarioAdmAcesso_entity_1 = require("../../../models/delphi/MlUsuarioAdmAcesso/MlUsuarioAdmAcesso.entity");
const appError_1 = require("../../../exceptions/appError");
let UserService = class UserService extends list_and_count_service_1.ListAndCountService {
    constructor(mlUsuarioRepo, mlMcmRepo, mlInstallRepo, mlOwnerRepo, mlEnderecoRepo, mlOwnerMlTipoComplementoRepo, mlTemplateBoxDetailRepo, dataSource) {
        super();
        this.mlUsuarioRepo = mlUsuarioRepo;
        this.mlMcmRepo = mlMcmRepo;
        this.mlInstallRepo = mlInstallRepo;
        this.mlOwnerRepo = mlOwnerRepo;
        this.mlEnderecoRepo = mlEnderecoRepo;
        this.mlOwnerMlTipoComplementoRepo = mlOwnerMlTipoComplementoRepo;
        this.mlTemplateBoxDetailRepo = mlTemplateBoxDetailRepo;
        this.dataSource = dataSource;
        this.repository = mlUsuarioRepo;
        this.entityClass = MlUsuario_entity_1.MlUsuario;
        this.relations = [];
    }
    async insertUserCondo(dto) {
        if ((!dto.uuidUsuario) || (dto.uuidUsuario.trim() === '')) {
            throw new appError_1.AppError(`uuidUsuario não informado`, 400);
        }
        const existente = await this.mlUsuarioRepo.findOne({
            select: { idUsuario: true },
            where: { uuidUsuario: dto.uuidUsuario },
        });
        if (existente) {
            return await this.updateUserCondo(dto);
        }
        const queryRunner = this.dataSource.createQueryRunner();
        try {
            await queryRunner.connect();
            await queryRunner.startTransaction();
            const manager = queryRunner.manager;
            const usuario = new MlUsuario_entity_1.MlUsuario();
            usuario.uuidUsuario = dto.uuidUsuario;
            usuario.nmUsuario = dto.nmUsuario?.toUpperCase() ?? '';
            usuario.telefone = dto.telefone;
            usuario.guid = dto.guid ?? usuario.guid;
            usuario.managementnodejs = dto?.managementnodejs ?? 1;
            usuario.flCadeirante = dto?.flCadeirante ?? 0;
            usuario.flReceiveInCommOnBoxes = dto?.flReceiveInCommonBoxes ?? 0;
            usuario.syncNodeJs = dto?.syncNodeJs ?? 0;
            const usuarioSalvo = await manager.save(usuario);
            const usuarioRetorno = {
                ...dto,
                nmUsuario: usuarioSalvo.nmUsuario,
                telefone: usuarioSalvo.telefone,
                guid: usuarioSalvo.guid,
                uuidUsuario: usuarioSalvo.uuidUsuario,
                flCadeirante: usuarioSalvo.flCadeirante,
                flReceiveInCommOnBoxes: usuario.flReceiveInCommOnBoxes,
                modulocker: []
            };
            if (dto.modulocker && dto.modulocker.length > 0) {
                for (const locker of dto.modulocker) {
                    if (!locker.snMcm || locker.snMcm.trim() === '') {
                        throw new appError_1.AppError('O número de série (snMcm) é obrigatório.', 400);
                    }
                    const mcm = await manager.findOne(MlMcm_entity_1.MlMcm, {
                        where: { snMcm: locker.snMcm },
                        relations: ['condo'],
                    });
                    if (!mcm) {
                        throw new appError_1.AppError(`Modulocker inválido: ${locker.snMcm}`, 400);
                    }
                    const ownerTipoComplemento = await manager.find(MlOwnerMlTipoComplemento_entity_1.MlOwnerMlTipoComplemento, {
                        where: { idOwner: mcm.condo.idOwner }
                    });
                    const idsOwnerTipoComplemento = ownerTipoComplemento?.map(owners => owners.idTipoComplemento);
                    const module = await manager.findOne(MlModule_entity_1.MlModule, {
                        where: { idMcm: mcm.idMcm }
                    });
                    if (!module)
                        throw new appError_1.AppError(`Módulo inválido ${mcm.idMcm}`, 400);
                    const unidadeLogica = await manager.findOne(MlUnidadelogica_entity_1.MlUnidadeLogica, {
                        where: { idModule: module.idModule }
                    });
                    if (!unidadeLogica)
                        throw new appError_1.AppError(`Unidade Lógica inválido ${module.idModule}`, 400);
                    const grupo = await manager.findOne(MlGrupoUsuario_entity_1.MlGrupoUsuario, {
                        where: { idUnidadeLogica: unidadeLogica.idUnidadeLogica }
                    });
                    if (!grupo)
                        throw new appError_1.AppError(`Grupo Usuário inválido ${unidadeLogica.idUnidadeLogica}`, 400);
                    const grupousuario = new MlGrupoUsuario_MlUsuario_entity_1.MlGrupoUsuario_MlUsuario();
                    grupousuario.idUsuario = usuarioSalvo.idUsuario;
                    grupousuario.idGrupoUsuario = grupo.idGrupoUsuario;
                    grupousuario.flUserAdm = locker?.flUserAdm ?? 0;
                    grupousuario.flManagementApp = locker?.flManagementApp ?? 0;
                    grupousuario.stUsuario = locker?.stUsuario ?? 0;
                    const grupoUsuarioSalvo = await manager.save(grupousuario);
                    const idEndereco = await this.ensureUserAddress(manager, usuarioSalvo.idUsuario, mcm.idMcm);
                    const lockerRetorno = {
                        ...locker,
                        stUsuario: grupoUsuarioSalvo.stUsuario,
                        flUserAdm: grupoUsuarioSalvo.flUserAdm,
                        flManagementApp: grupoUsuarioSalvo.flManagementApp,
                        complemento: []
                    };
                    if (dto.modulocker && dto.modulocker.length > 0) {
                        if (locker.complemento && locker.complemento.length > 0) {
                            const descricoes = locker.complemento
                                .map(c => c.dsComplemento)
                                .filter(ds => ds && ds.trim() !== '');
                            if (descricoes.length !== locker.complemento.length) {
                                throw new appError_1.AppError(`Tipo de Complemento não informado`, 400);
                            }
                            const tiposEncontrados = await manager.find(MlTipoComplemento_entity_1.MlTipoComplemento, {
                                where: { dsComplemento: (0, typeorm_2.In)(descricoes) }
                            });
                            const complementosParaSalvar = [];
                            const dadosOriginaisComplemento = [];
                            for (const complemento of locker.complemento) {
                                const tipoComplemento = tiposEncontrados.find(t => t.dsComplemento?.toLowerCase() === complemento.dsComplemento?.toLowerCase());
                                if (!tipoComplemento) {
                                    throw new appError_1.AppError(`Tipo de Complemento inválido: ${complemento.dsComplemento}`, 400);
                                }
                                if (!idsOwnerTipoComplemento.includes(tipoComplemento.idTipoComplemento)) {
                                    throw new appError_1.AppError(`Complemento '${complemento.dsComplemento}' divergente do definido para o Condomínio.`, 400);
                                }
                                const complementoMcm = new MlComplemento_entity_1.MlComplemento();
                                complementoMcm.idTipoComplemento = new MlTipoComplemento_entity_1.MlTipoComplemento();
                                complementoMcm.idTipoComplemento.idTipoComplemento = tipoComplemento.idTipoComplemento;
                                complementoMcm.vlComplemento = complemento.vlComplemento;
                                complementoMcm.idEndereco = new MlEndereco_entity_1.MlEnderecoModel();
                                complementoMcm.idEndereco.idEndereco = idEndereco;
                                complementosParaSalvar.push(complementoMcm);
                                dadosOriginaisComplemento.push(complemento);
                            }
                            const complementosSalvos = await manager.save(complementosParaSalvar);
                            complementosSalvos.forEach((complementoSalvo, index) => {
                                const complementoOriginal = dadosOriginaisComplemento[index];
                                lockerRetorno.complemento.push({
                                    ...complementoOriginal,
                                    uuidComplemento: complementoSalvo.uuidComplemento,
                                    dsComplemento: complementoOriginal.dsComplemento,
                                    vlComplemento: complementoSalvo.vlComplemento
                                });
                            });
                        }
                        if (locker.flUserAdm === 1) {
                            const acessosParaSalvar = [];
                            for (let dia = 1; dia <= 7; dia++) {
                                const usuarioAdmAcesso = new MlUsuarioAdmAcesso_entity_1.MlUsuarioAdmAcesso();
                                usuarioAdmAcesso.idUsuario = usuarioSalvo.idUsuario;
                                usuarioAdmAcesso.idGrupoUsuario = grupo.idGrupoUsuario;
                                usuarioAdmAcesso.diaSemana = dia.toString();
                                usuarioAdmAcesso.inicio = '00:00';
                                usuarioAdmAcesso.fim = '23:59';
                                acessosParaSalvar.push(usuarioAdmAcesso);
                            }
                            await manager.save(acessosParaSalvar);
                        }
                        usuarioRetorno.modulocker.push(lockerRetorno);
                    }
                }
            }
            else {
                throw new appError_1.AppError('O modulocker não foi informado', 400);
            }
            await queryRunner.commitTransaction();
            return usuarioRetorno;
        }
        catch (error) {
            if (queryRunner.isTransactionActive) {
                try {
                    await queryRunner.rollbackTransaction();
                }
                catch (rollbackError) {
                    common_1.Logger.error(`insertUserCondo: rollback falhou -> ${rollbackError?.message}`);
                }
            }
            if (error instanceof appError_1.AppError) {
                throw error;
            }
            const message = mssql_error_translators_1.MssqlErrorTranslator.translate(error);
            throw new Error(message.message, { cause: error });
        }
        finally {
            await queryRunner.release();
        }
    }
    async ensureUserAddress(manager, idUsuario, idMcm) {
        const existente = await manager.findOne(MlUsuarioMlEndereco_entity_1.MlUsuarioMlEndereco, {
            where: { idUsuario, idMcm },
        });
        if (existente)
            return existente.idEndereco;
        const rows = await manager.query(`
            SELECT TOP 1 E.LOGRADOURO, E.NUMERO, E.COMPLEMENTO, E.BAIRRO, E.CEP, E.IDCIDADE
            FROM MLUSUARIO U WITH(NOLOCK)
                JOIN MLUSUARIO_MLENDERECO UE WITH(NOLOCK) ON ( UE.IDUSUARIO = U.IDUSUARIO )
                JOIN MLENDERECO E WITH(NOLOCK) ON ( E.IDENDERECO = UE.IDENDERECO )
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK) ON ( GU.IDUSUARIO = U.IDUSUARIO )
            WHERE UE.IDMCM = @0 AND GU.FLUSERADM = 1 AND ISNULL(U.STUSUARIO, 0) <> 2
        `, [idMcm]);
        if (!rows?.length)
            throw new appError_1.AppError(`Modulocker ${idMcm} sem endereco de instalacao para copiar`, 400);
        const modelo = rows[0];
        const endereco = new MlEndereco_entity_1.MlEnderecoModel();
        endereco.logradouro = modelo.LOGRADOURO?.toUpperCase() ?? '';
        endereco.numero = modelo.NUMERO;
        endereco.complemento = modelo.COMPLEMENTO?.toUpperCase() ?? '';
        endereco.bairro = modelo.BAIRRO?.toUpperCase() ?? '';
        endereco.cep = modelo.CEP;
        endereco.cidade = new MlCidade_entity_1.MlCidadeModel();
        endereco.cidade.idCidade = modelo.IDCIDADE;
        const salvo = await manager.save(endereco);
        const vinculo = new MlUsuarioMlEndereco_entity_1.MlUsuarioMlEndereco();
        vinculo.idEndereco = salvo.idEndereco;
        vinculo.idMcm = idMcm;
        vinculo.idUsuario = idUsuario;
        await manager.save(vinculo);
        return salvo.idEndereco;
    }
    async updateUserCondo(dto) {
        const queryRunner = this.dataSource.createQueryRunner();
        try {
            await queryRunner.connect();
            await queryRunner.startTransaction();
            const manager = queryRunner.manager;
            let usuario = await manager.findOne(MlUsuario_entity_1.MlUsuario, {
                where: { uuidUsuario: dto.uuidUsuario }
            });
            if (!usuario) {
                throw new appError_1.AppError(`Usuário ${dto.uuidUsuario} não encontrado`, 404);
            }
            usuario.nmUsuario = dto.nmUsuario?.toUpperCase() ?? usuario.nmUsuario;
            usuario.token = dto.token ?? usuario.token ?? 'MODULOCKER NODEJS';
            usuario.guid = dto.guid ?? usuario.guid;
            usuario.systemOp = dto.systemOp ?? usuario.systemOp;
            usuario.versionOp = dto.versionOp ?? usuario.versionOp;
            usuario.appVersion = dto.appVersion ?? usuario.appVersion;
            usuario.idStApp = dto.idStApp ?? usuario.idStApp ?? 1;
            usuario.telefone = dto.telefone ?? usuario.telefone;
            usuario.notifyWpp = dto.notifyWpp ?? usuario.notifyWpp ?? 0;
            usuario.flCadeirante = dto.flCadeirante ?? usuario.flCadeirante ?? 0;
            usuario.flReceiveInCommOnBoxes = dto.flReceiveInCommonBoxes ?? usuario.flReceiveInCommOnBoxes ?? 0;
            usuario.managementnodejs = dto?.managementnodejs ?? 1;
            usuario.syncNodeJs = dto?.syncNodeJs ?? 0;
            const usuarioSalvo = await manager.save(usuario);
            const usuarioRetorno = {
                ...dto,
                nmUsuario: usuarioSalvo.nmUsuario,
                token: usuarioSalvo.token,
                guid: usuarioSalvo.guid,
                systemOp: usuarioSalvo.systemOp,
                versionOp: usuarioSalvo.versionOp,
                appVersion: usuarioSalvo.appVersion,
                idStApp: usuarioSalvo.idStApp,
                telefone: usuarioSalvo.telefone,
                notifyWpp: usuarioSalvo.notifyWpp,
                flCadeirante: usuarioSalvo.flCadeirante,
                flReceiveInCommOnBoxes: usuario.flReceiveInCommOnBoxes,
                modulocker: []
            };
            if (dto.modulocker && dto.modulocker.length > 0) {
                for (const locker of dto.modulocker) {
                    if (!locker.snMcm || locker.snMcm.trim() === '') {
                        throw new appError_1.AppError('O número de série (snMcm) é obrigatório.', 400);
                    }
                    const mcm = await manager.findOne(MlMcm_entity_1.MlMcm, {
                        where: { snMcm: locker.snMcm }
                    });
                    if (!mcm)
                        throw new appError_1.AppError(`Modulocker inválido: ${locker.snMcm}`, 400);
                    const module = await manager.findOne(MlModule_entity_1.MlModule, { where: { idMcm: mcm.idMcm } });
                    const unidadeLogica = await manager.findOne(MlUnidadelogica_entity_1.MlUnidadeLogica, { where: { idModule: module.idModule } });
                    const grupo = await manager.findOne(MlGrupoUsuario_entity_1.MlGrupoUsuario, { where: { idUnidadeLogica: unidadeLogica.idUnidadeLogica } });
                    let grupousuario = await manager.findOne(MlGrupoUsuario_MlUsuario_entity_1.MlGrupoUsuario_MlUsuario, {
                        where: {
                            idUsuario: usuarioSalvo.idUsuario,
                            idGrupoUsuario: grupo.idGrupoUsuario,
                        }
                    });
                    if (!grupousuario) {
                        grupousuario = new MlGrupoUsuario_MlUsuario_entity_1.MlGrupoUsuario_MlUsuario();
                        grupousuario.idUsuario = usuarioSalvo.idUsuario;
                        grupousuario.idGrupoUsuario = grupo.idGrupoUsuario;
                        grupousuario.flUserAdm = locker?.flUserAdm ?? 0;
                        grupousuario.flManagementApp = locker?.flManagementApp ?? 0;
                        grupousuario.stUsuario = locker?.stUsuario ?? 0;
                    }
                    grupousuario.flUserAdm = locker?.flUserAdm ?? grupousuario.flUserAdm;
                    grupousuario.flManagementApp = locker?.flManagementApp ?? grupousuario.flManagementApp;
                    grupousuario.stUsuario = locker?.stUsuario ?? grupousuario.stUsuario;
                    const grupoUsuarioSalvo = await manager.save(grupousuario);
                    if (locker?.flUserAdm === 1) {
                        await manager.query(`
                            IF NOT EXISTS (
                                SELECT TOP 1 IDUSUARIOADMACESSO FROM MLUSUARIOADMACESSO
                                WHERE IDUSUARIO = @0 AND IDGRUPOUSUARIO = @1
                            )
                            BEGIN
                                INSERT INTO MLUSUARIOADMACESSO ( IDUSUARIO, IDGRUPOUSUARIO, DIASEMANA, INICIO, FIM )
                                VALUES ( @0, @1, 1, '00:00', '23:59' ), ( @0, @1, 2, '00:00', '23:59' ),
                                       ( @0, @1, 3, '00:00', '23:59' ), ( @0, @1, 4, '00:00', '23:59' ),
                                       ( @0, @1, 5, '00:00', '23:59' ), ( @0, @1, 6, '00:00', '23:59' ),
                                       ( @0, @1, 7, '00:00', '23:59' )
                            END
                        `, [usuarioSalvo.idUsuario, grupo.idGrupoUsuario]);
                    }
                    else if (locker?.flUserAdm === 0) {
                        await manager.query(`
                            DELETE FROM MLUSUARIOADMACESSO
                            WHERE IDUSUARIO = @0 AND IDGRUPOUSUARIO = @1
                        `, [usuarioSalvo.idUsuario, grupo.idGrupoUsuario]);
                    }
                    const complementosRetorno = [];
                    if (locker.complemento && locker.complemento.length > 0) {
                        const idEnderecoDoMcm = await this.ensureUserAddress(manager, usuarioSalvo.idUsuario, mcm.idMcm);
                        for (const complemento of locker.complemento) {
                            if (!complemento.dsComplemento || complemento.dsComplemento.trim() === '') {
                                throw new appError_1.AppError(`Complemento (dsComplemento) não informado`, 400);
                            }
                            const complementosDb = await manager.query(`
                                SELECT 
                                    CO.IDCOMPLEMENTO, CO.IDENDERECO, CO.IDTIPOCOMPLEMENTO, 
                                    CO.VLCOMPLEMENTO, CO.UUIDCOMPLEMENTO, CO.ORDEM, 
                                    CO.RECEIVERID, CO.IDREST, CO.IDUSUARIOREST, CO.DTLOG  
                                FROM MLMCM MCM WITH(NOLOCK)
                                JOIN MLUSUARIO_MLENDERECO UE WITH(NOLOCK) ON (UE.IDMCM = MCM.IDMCM) 
                                JOIN MLENDERECO E WITH(NOLOCK) ON (E.IDENDERECO = UE.IDENDERECO) 
                                JOIN MLCOMPLEMENTO CO WITH(NOLOCK) ON (E.IDENDERECO = CO.IDENDERECO)
                                JOIN MLTIPOCOMPLEMENTO T WITH(NOLOCK) ON (CO.IDTIPOCOMPLEMENTO = T.IDTIPOCOMPLEMENTO)
                                WHERE MCM.IDMCM = @0 
                                  AND UE.IDUSUARIO = @1 
                                  AND T.DSCOMPLEMENTO = @2
                            `, [mcm.idMcm, usuarioSalvo.idUsuario, complemento.dsComplemento]);
                            const tipoComplemento = await manager.findOne(MlTipoComplemento_entity_1.MlTipoComplemento, {
                                where: { dsComplemento: complemento.dsComplemento }
                            });
                            if (!tipoComplemento) {
                                throw new appError_1.AppError(`Tipo de Complemento inválido: ${complemento.dsComplemento}`, 400);
                            }
                            let vinculoComplemento = complementosDb?.length
                                ? await manager.findOne(MlComplemento_entity_1.MlComplemento, {
                                    where: { idComplemento: complementosDb[0].IDCOMPLEMENTO },
                                    relations: ['idTipoComplemento'],
                                })
                                : undefined;
                            if (!vinculoComplemento) {
                                vinculoComplemento = new MlComplemento_entity_1.MlComplemento();
                                vinculoComplemento.idTipoComplemento = new MlTipoComplemento_entity_1.MlTipoComplemento();
                                vinculoComplemento.idEndereco = new MlEndereco_entity_1.MlEnderecoModel();
                                vinculoComplemento.idEndereco.idEndereco = idEnderecoDoMcm;
                            }
                            vinculoComplemento.idTipoComplemento.idTipoComplemento = tipoComplemento.idTipoComplemento;
                            vinculoComplemento.vlComplemento = complemento.vlComplemento;
                            const vinculoSalvo = await manager.save(vinculoComplemento);
                            complementosRetorno.push({
                                uuidComplemento: complemento.uuidComplemento,
                                dsComplemento: tipoComplemento.dsComplemento,
                                vlComplemento: vinculoSalvo.vlComplemento
                            });
                        }
                    }
                    else {
                        const complementosDb = await manager.query(`
                            SELECT c.uuidComplemento, tc.dsComplemento, c.vlComplemento
                            FROM MLCOMPLEMENTO c
                            INNER JOIN MLTIPOCOMPLEMENTO tc ON c.idTipoComplemento = tc.idTipoComplemento
                            INNER JOIN MLUSUARIO_MLENDERECO ume ON c.idEndereco = ume.idEndereco
                            WHERE ume.idUsuario = @0 AND ume.idMcm = @1
                        `, [usuarioSalvo.idUsuario, mcm.idMcm]);
                        if (complementosDb && complementosDb.length > 0) {
                            for (const comp of complementosDb) {
                                complementosRetorno.push({
                                    uuidComplemento: comp.uuidComplemento,
                                    dsComplemento: comp.dsComplemento,
                                    vlComplemento: comp.vlComplemento
                                });
                            }
                        }
                    }
                    usuarioRetorno.modulocker.push({
                        uuidMcm: mcm.uuidMcm,
                        stUsuario: grupoUsuarioSalvo.stUsuario,
                        flUserAdm: grupoUsuarioSalvo.flUserAdm,
                        flManagementApp: grupoUsuarioSalvo.flManagementApp,
                        complemento: complementosRetorno
                    });
                }
            }
            await queryRunner.commitTransaction();
            return usuarioRetorno;
        }
        catch (error) {
            if (queryRunner.isTransactionActive) {
                try {
                    await queryRunner.rollbackTransaction();
                }
                catch (rollbackError) {
                    common_1.Logger.error(`updateUserCondo: rollback falhou -> ${rollbackError?.message}`);
                }
            }
            if (error instanceof appError_1.AppError)
                throw error;
            const message = mssql_error_translators_1.MssqlErrorTranslator.translate(error);
            throw new Error(message.message, { cause: error });
        }
        finally {
            await queryRunner.release();
        }
    }
    async findByUuidUsuario(uuidUsuario, isUpdate = false) {
        if (!uuidUsuario)
            throw new Error('Parametro obrigatório para buscar o Usuário');
        const usuario = await this.mlUsuarioRepo.findOne({
            where: { uuidUsuario: uuidUsuario }
        });
        if (!usuario)
            throw new Error('Usuário não encontrado para o UUID: ' + uuidUsuario);
        const rows = await this.dataSource.query(`
                    SELECT 
                        US.UUIDUSUARIO id, 
                        I.UUIDINSTALL condoId,
                        US.NMUSUARIO name,
                        US.TELEFONE phone,
                        US.TOKEN firebaseToken,
                        US.GUID guid,
                        US.FLCADEIRANTE isHandicap,
                        US.FLRECEIVEINCOMMONBOXES receiveOnlyOnHandiBoxes,
                        US.APPVERSION appVersion,
                        US.SYSTEMOP appOS,
                        USEN.IDENDERECO as idEndereco,
                        ISNULL(GRUS.STUSUARIO,0) status
                    FROM MLGRUPOUSUARIO_MLUSUARIO GRUS WITH(NOLOCK) 
                    JOIN MLGRUPOUSUARIO GU WITH(NOLOCK) ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO ) 
                    JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( GU.IDUNIDADELOGICA = UL.IDUNIDADELOGICA ) 
                    JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMODULE = UL.IDMODULE ) 
                    JOIN MLMCM MCM WITH(NOLOCK) ON ( MCM.IDMCM = MD.IDMCM ) 
                    JOIN MLINSTALL I WITH(NOLOCK) ON ( MCM.IDINSTALL = I.IDINSTALL )
                    JOIN MLUSUARIO US WITH(NOLOCK) ON ( GRUS.IDUSUARIO = US.IDUSUARIO ) 
                    JOIN MLUSUARIO_MLENDERECO USEN WITH(NOLOCK) ON ( USEN.IDUSUARIO = US.IDUSUARIO AND USEN.IDMCM = MCM.IDMCM)                    
                    WHERE TRY_CONVERT(uniqueidentifier, US.UUIDUSUARIO) = @0
                        AND NOT EXISTS (
                            SELECT 1 
                            FROM MLCOMPLEMENTO CO_V WITH(NOLOCK)
                            WHERE CO_V.IDENDERECO = USEN.IDENDERECO
                                AND (CO_V.VLCOMPLEMENTO IS NULL OR CO_V.VLCOMPLEMENTO = '')
                        )
                `, [uuidUsuario]);
        if (!rows || rows.length === 0) {
            common_1.Logger.debug(`Usuário não está com o cadastro completo -> uuidUsuario: ${uuidUsuario}`);
            return null;
        }
        const allAddressIds = rows.length > 0 ? [rows[0].idEndereco] : [];
        const allComplements = await this.dataSource.query(`
            SELECT CP.IDENDERECO as idEndereco, OTC.UUIDTIPOCOMPLEMENTO as [kindId], CP.VLCOMPLEMENTO as value
            FROM MLCOMPLEMENTO CP WITH(NOLOCK)
            JOIN MLUSUARIO_MLENDERECO UE WITH(NOLOCK) ON ( CP.IDENDERECO = UE.IDENDERECO ) 
            JOIN MLMCM M WITH(NOLOCK) ON ( UE.IDMCM = M.IDMCM )
            JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = M.IDINSTALL )
            JOIN MLOWNER_MLTIPOCOMPLEMENTO OTC WITH(NOLOCK) ON  ( I.IDOWNER = OTC.IDOWNER AND CP.IDTIPOCOMPLEMENTO =OTC.IDTIPOCOMPLEMENTO )
            WHERE CP.IDENDERECO IN (${allAddressIds.join(',')})
        `);
        const baseRow = rows[0];
        const condosMap = new Map();
        for (const row of rows) {
            if (!condosMap.has(row.condoId)) {
                condosMap.set(row.condoId, {
                    condoId: row.condoId,
                    units: [],
                    status: row.status
                });
            }
            const unitsForThisAddress = allComplements
                .filter((c) => c.idEndereco === row.idEndereco)
                .map((c) => ({ kindId: c.kindId, value: c.value }));
            condosMap.get(row.condoId).units.push(...unitsForThisAddress);
        }
        const baseObject = {
            id: baseRow.id,
            name: baseRow.name,
            phone: baseRow.phone,
            firebaseToken: baseRow.firebaseToken,
            guid: baseRow.guid,
            isHandicap: !!baseRow.isHandicap,
            receiveOnlyOnHandiBoxes: !!baseRow.receiveOnlyOnHandiBoxes,
            appVersion: baseRow.appVersion,
            appOS: baseRow.appOS,
            condos: Array.from(condosMap.values()).filter(condo => condo.units.length > 0)
        };
        if (isUpdate) {
            return baseObject;
        }
        return baseObject;
    }
    async importUser(uuidInstall) {
        common_1.Logger.debug(`Import User Payload -> uuidInstall: ${uuidInstall}`);
        try {
            if (uuidInstall === undefined || uuidInstall === null)
                throw new appError_1.AppError('Modulocker inválido', 400);
            await this.dataSource.query(`EXEC dbo.sp_ImportarUsuarioModulocker @uuidInstall = @0`, [uuidInstall]);
            common_1.Logger.debug(`Import user uuidInstall: ${uuidInstall} concluído com sucesso`);
        }
        catch (error) {
            common_1.Logger.error(`Import user uuidInstall: ${uuidInstall} falhou.`);
            if (error instanceof Error) {
                common_1.Logger.error(`Motivo: ${error.message}`);
                common_1.Logger.error(`Stack: ${error.stack}`);
            }
            else {
                common_1.Logger.error(`Erro desconhecido: ${error}`);
            }
            if (error instanceof appError_1.AppError) {
                throw error;
            }
            const message = mssql_error_translators_1.MssqlErrorTranslator.translate(error);
            throw new Error(message.message || 'Erro interno ao importar usuário');
        }
    }
};
exports.UserService = UserService;
exports.UserService = UserService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(MlUsuario_entity_1.MlUsuario, database_con_names_1.DatabaseConnection.Legacy)),
    __param(1, (0, typeorm_1.InjectRepository)(MlMcm_entity_1.MlMcm, database_con_names_1.DatabaseConnection.Legacy)),
    __param(2, (0, typeorm_1.InjectRepository)(condo_entity_1.MlInstall, database_con_names_1.DatabaseConnection.Legacy)),
    __param(3, (0, typeorm_1.InjectRepository)(MlOwner_entity_1.MlOwner, database_con_names_1.DatabaseConnection.Legacy)),
    __param(4, (0, typeorm_1.InjectRepository)(MlEndereco_entity_1.MlEnderecoModel, database_con_names_1.DatabaseConnection.Legacy)),
    __param(5, (0, typeorm_1.InjectRepository)(MlOwnerMlTipoComplemento_entity_1.MlOwnerMlTipoComplemento, database_con_names_1.DatabaseConnection.Legacy)),
    __param(6, (0, typeorm_1.InjectRepository)(MlTemplateBoxDetail_entity_1.MlTemplateBoxDetail, database_con_names_1.DatabaseConnection.Legacy)),
    __param(7, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], UserService);
//# sourceMappingURL=user.service.js.map