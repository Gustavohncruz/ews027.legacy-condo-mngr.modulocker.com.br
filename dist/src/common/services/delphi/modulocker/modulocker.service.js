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
exports.ModulockerService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const MlMcm_entity_1 = require("../../../models/delphi/MlMcm/MlMcm.entity");
const list_and_count_service_1 = require("../../../../components/list-and-count/list-and-count.service");
const mssql_error_translators_1 = require("../../../../components/list-and-count/mssql-error-translators");
const typeorm_2 = require("typeorm");
const Modulocker_entity_1 = require("../../../models/delphi/MlMcm/Modulocker.entity");
const MlEndereco_entity_1 = require("../../../models/delphi/MlEndereco/MlEndereco.entity");
const MlCidade_entity_1 = require("../../../models/delphi/MlEndereco/MlCidade.entity");
const condo_entity_1 = require("../../../models/delphi/Condo/condo.entity");
const MlOwner_entity_1 = require("../../../models/delphi/MlOwner/MlOwner.entity");
const database_con_names_1 = require("../../../constants/database-con-names");
const MlOwnerMlTipoComplemento_entity_1 = require("../../../models/delphi/MlOwnerMlTipoComplemento/MlOwnerMlTipoComplemento.entity");
const MlMcmMlTipoComplemento_entity_1 = require("../../../models/delphi/MlMcmMlTipoComplemento/MlMcmMlTipoComplemento.entity");
const MlMcmParameter_entity_1 = require("../../../models/delphi/MlMcmParameter/MlMcmParameter.entity");
const mcmparameters_constants_1 = require("../../../constants/mcmparameters.constants");
const MlModule_entity_1 = require("../../../models/delphi/MlModule/MlModule.entity");
const MlUnidadelogica_entity_1 = require("../../../models/delphi/MlUnidadeLogica/MlUnidadelogica.entity");
const MlBox_entity_1 = require("../../../models/delphi/MlBox/MlBox.entity");
const MlTemplateBoxDetail_entity_1 = require("../../../models/delphi/MlTemplateBoxDetail/MlTemplateBoxDetail.entity");
const MlGrupoUsuario_entity_1 = require("../../../models/delphi/MlGrupoUsuario/MlGrupoUsuario.entity");
const MlUsuario_entity_1 = require("../../../models/delphi/MlUsuario/MlUsuario.entity");
const MlGrupoUsuario_MlUsuario_entity_1 = require("../../../models/delphi/MlGrupoUsuario_MlUsuario/MlGrupoUsuario_MlUsuario.entity");
const MlParame_entity_1 = require("../../../models/delphi/MlParame/MlParame.entity");
const MlUsuarioMlEndereco_entity_1 = require("../../../models/delphi/MlUsuarioMlEndereco/MlUsuarioMlEndereco.entity");
const MlComplemento_entity_1 = require("../../../models/delphi/MlComplemento/MlComplemento.entity");
const MlOwnerUnidadeLogica_entity_1 = require("../../../models/delphi/MlOwnerUnidadeLogica/MlOwnerUnidadeLogica.entity");
const MlTipoComplemento_entity_1 = require("../../../models/delphi/MlTipoComplemento/MlTipoComplemento.entity");
const MlParametroOperacional_entity_1 = require("../../../models/delphi/MlParametroOperacional/MlParametroOperacional.entity");
const parametroOperacional_constants_1 = require("../../../constants/parametroOperacional.constants");
const appError_1 = require("../../../exceptions/appError");
const crypto = require("crypto");
const box_helper_1 = require("../../../helper/box.helper");
const chave_box_1 = require("../crypto/chave-box");
let ModulockerService = class ModulockerService extends list_and_count_service_1.ListAndCountService {
    constructor(mlMcmRepo, mlInstallRepo, mlOwnerRepo, mlEnderecoRepo, mlOwnerMlTipoComplementoRepo, mlTemplateBoxDetailRepo, dataSource) {
        super();
        this.mlMcmRepo = mlMcmRepo;
        this.mlInstallRepo = mlInstallRepo;
        this.mlOwnerRepo = mlOwnerRepo;
        this.mlEnderecoRepo = mlEnderecoRepo;
        this.mlOwnerMlTipoComplementoRepo = mlOwnerMlTipoComplementoRepo;
        this.mlTemplateBoxDetailRepo = mlTemplateBoxDetailRepo;
        this.dataSource = dataSource;
        this.CHAVE = 'VIEW QRCODE';
        this.repository = mlMcmRepo;
        this.entityClass = MlMcm_entity_1.MlMcm;
        this.relations = [];
    }
    validaFilter(filter) {
        if (filter === undefined) {
            filter = {
                where: {},
                skip: 0,
                take: 100,
                ordenation: {}
            };
        }
        else {
            if (filter?.where === undefined)
                filter.where = {};
            if (filter?.ordenation === undefined)
                filter.ordenation = {};
            if (filter?.take === undefined)
                filter.take = 100;
            if (filter?.skip === undefined)
                filter.skip = 0;
        }
        return filter;
    }
    async list(filter) {
        filter = this.validaFilter(filter);
        let modulockers = await this.mlMcmRepo.find({
            where: filter.where,
            take: filter.take,
            skip: filter.skip,
            order: filter.ordenation,
            relations: [
                'condo',
                'endereco.cidade.uf'
            ]
        });
        return {
            info: {
                total: await this.count(filter),
                size: modulockers?.length ?? 0,
                offset: filter?.skip ?? 0,
                limit: filter?.take ?? 0,
            },
            data: modulockers
        };
    }
    async count(filter) {
        filter = this.validaFilter(filter);
        return await this.mlMcmRepo.count({
            where: filter.where,
            skip: filter.skip,
            take: filter.take,
            order: filter.ordenation,
        });
    }
    async findBySerialNumber(serialNumber) {
        let modulocker = await this.mlMcmRepo.findOne({
            where: {
                snMcm: serialNumber
            },
            relations: [
                'endereco.cidade.uf',
                'condo'
            ]
        });
        if (!modulocker)
            throw new Error('Não existe modulocker com o serialnumber informado ' + serialNumber);
        modulocker.descriptionMcm = `${modulocker.condo?.description}: ${modulocker.descriptionMcm}`;
        delete modulocker.condo;
        return modulocker;
    }
    async findByCondoId(condoId) {
        let modulockers = await this.mlMcmRepo.find({
            where: {
                condo: { id: condoId }
            },
            relations: [
                'endereco.cidade.uf',
                'condo'
            ]
        });
        return modulockers;
    }
    async listBySerialNumbers(dto) {
        let modulockers = await this.mlMcmRepo.find({
            where: {
                snMcm: (0, typeorm_2.In)(dto.serialNumbers)
            },
            relations: [
                'endereco.cidade.uf',
                'condo'
            ]
        });
        if (!modulockers)
            throw new Error('Falha ao buscar Modulockers');
        common_1.Logger.debug('Modulockers -> ' + JSON.stringify(modulockers, undefined, 2));
        return modulockers;
    }
    async updateModulockerCondoInfo(data) {
        if (data === undefined || data === null)
            throw new Error('Parametros inválidos');
        const modulocker = await this.repository.findOne({
            where: {
                uuidMcm: data.id,
            }
        });
        if (modulocker === undefined || modulocker === null)
            throw new Error('Modulocker inválido');
        try {
            if (data?.description)
                modulocker.descriptionMcm = data.description;
            if (data?.observation)
                modulocker.observation = data.observation;
            if (data?.enableOfflinePickup)
                modulocker.enableOfflinePickup = data.enableOfflinePickup;
            if (data?.validityMinutes)
                modulocker.validityMinutes = data.validityMinutes;
            if (data?.isBrokerModulocker)
                modulocker.isBrokerModulocker = data.isBrokerModulocker;
            return await this.mlMcmRepo.save(modulocker, { reload: true, });
        }
        catch (error) {
            const translated = mssql_error_translators_1.MssqlErrorTranslator.translate(error);
            throw new Error(translated.message);
        }
    }
    async insertModulockerCondoInfo(dto) {
        return await this.dataSource.transaction(async (manager) => {
            try {
                const installMcm = await manager.findOne(condo_entity_1.MlInstall, {
                    where: { id: dto.uuidInstall }
                });
                if (!installMcm)
                    throw new appError_1.AppError('Site inválido', 400);
                if (!installMcm.idOwner || installMcm.idOwner <= 0) {
                    throw new appError_1.AppError('Owner não informado ou inválido na instalação', 400);
                }
                const [ownerInstall, tiposComplemento] = await Promise.all([
                    manager.findOne(MlOwner_entity_1.MlOwner, { where: { idOwner: installMcm.idOwner } }),
                    manager.find(MlOwnerMlTipoComplemento_entity_1.MlOwnerMlTipoComplemento, { where: { idOwner: installMcm.idOwner } })
                ]);
                if (!ownerInstall)
                    throw new appError_1.AppError('Owner não encontrado', 204);
                if (!tiposComplemento || tiposComplemento.length === 0) {
                    throw new appError_1.AppError('Tipo de complemento não definido', 400);
                }
                const enderecoInstall = await manager.findOne(MlEndereco_entity_1.MlEnderecoModel, {
                    where: { idEndereco: ownerInstall.idEndereco },
                    relations: ['cidade']
                });
                if (!enderecoInstall)
                    throw new appError_1.AppError('Endereço não encontrado', 204);
                const cidade = await manager.findOne(MlCidade_entity_1.MlCidadeModel, {
                    where: { dsCidade: enderecoInstall.cidade.dsCidade }
                });
                if (!cidade)
                    throw new appError_1.AppError('Cidade não encontrada', 204);
                const endereco = new MlEndereco_entity_1.MlEnderecoModel();
                endereco.logradouro = enderecoInstall.logradouro?.toUpperCase() ?? '';
                endereco.numero = enderecoInstall.numero;
                endereco.complemento = enderecoInstall.complemento?.toUpperCase() ?? '';
                endereco.bairro = enderecoInstall.bairro?.toUpperCase() ?? '';
                endereco.cep = enderecoInstall.cep;
                endereco.cidade = new MlCidade_entity_1.MlCidadeModel();
                endereco.cidade.idCidade = cidade.idCidade;
                const enderecoMcm = await manager.save(endereco);
                const dtNow = new Date();
                const mcm = new Modulocker_entity_1.Modulocker();
                mcm.snMcm = dto.snMcm?.toUpperCase() ?? '';
                mcm.dhInstalacao = dto?.dhInstalacao ?? dtNow;
                mcm.dsMcm = dto.dsMcm?.toUpperCase() ?? '';
                mcm.cahtaValidityMin = dto?.cahtaValidityMin ?? 1440;
                mcm.uuidMcm = dto.uuidMcm?.toUpperCase() ?? '';
                mcm.aprovacaoAutomatica = dto?.aprovacaoAutomatica ?? 1;
                mcm.flBlockCadeirante = dto?.flBlockCadeirante ?? 0;
                mcm.protoBuffer = dto?.protoBuffer ?? 2;
                mcm.idEndereco = enderecoMcm.idEndereco;
                mcm.connId = dto?.connId ?? 'bc:dd:c2:d1:b8:ae';
                mcm.ip = dto?.ip ?? '127.0.0.1';
                mcm.stMcm = dto?.stMcm ?? 0;
                mcm.idInstall = installMcm.idx;
                mcm.isBrokerModulocker = dto?.isBrokerModulocker ?? 1;
                mcm.managementnodejs = dto?.managementnodejs ?? 1;
                const mcmSalvo = await manager.save(mcm);
                const parame = new MlParame_entity_1.MlParame();
                parame.chave = 'IDMCM MONITOR ONLINE STATUS';
                parame.valor = mcmSalvo.idMcm.toString();
                await manager.save(parame);
                const tiposComplementoMcmArray = tiposComplemento.map(tipo => {
                    const tipoComplementoMcm = new MlMcmMlTipoComplemento_entity_1.MlMcmMlTipoComplemento();
                    tipoComplementoMcm.idTipoComplemento = tipo.idTipoComplemento;
                    tipoComplementoMcm.ordem = tipo.ordem;
                    tipoComplementoMcm.idMcm = mcmSalvo.idMcm;
                    return tipoComplementoMcm;
                });
                if (tiposComplementoMcmArray.length > 0)
                    await manager.save(tiposComplementoMcmArray);
                const dtoMapParametroOperacional = new Map((dto.parametroOperacional || []).map(p => [p.chave, p.valor]));
                const listaParametroOperacional = Object.entries(parametroOperacional_constants_1.DEFAULT_PARAMETRO_OPERACIONAL).map(([chave, defaultValue]) => {
                    const mcmParametroOperacional = new MlParametroOperacional_entity_1.MlParametroOperacional();
                    mcmParametroOperacional.idMcm = mcmSalvo.idMcm;
                    mcmParametroOperacional.chave = chave;
                    mcmParametroOperacional.valor = dtoMapParametroOperacional.get(chave) ?? defaultValue;
                    return mcmParametroOperacional;
                });
                const parametrosOperacionaisSalvos = await manager.save(listaParametroOperacional);
                const dtoMap = new Map((dto.mcmParameter || []).map(p => [p.chave, p.valor]));
                const lista = Object.entries(mcmparameters_constants_1.MCM_PARAM_DEFAULTS).map(([chave, defaultValue]) => {
                    const mcmParameter = new MlMcmParameter_entity_1.MlMcmParameter();
                    mcmParameter.idMcm = mcmSalvo.idMcm;
                    mcmParameter.chave = chave;
                    mcmParameter.valor = dtoMap.get(chave) ?? defaultValue;
                    return mcmParameter;
                });
                const parametrosMcmSalvos = await manager.save(lista);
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
                if (blocoAtual.length > 0)
                    blocosDeBoxes.push(blocoAtual);
                let firstIdUnidadeLogica = 0;
                const modulosCriados = [];
                const todasAsBoxesMcm = [];
                for (const [index, bloco] of blocosDeBoxes.entries()) {
                    const jsonBoxParams = JSON.stringify(bloco);
                    let templateBoxResult = await manager.query(`EXEC dbo.sp_BuscarTemplateBox @JsonPares = @0`, [jsonBoxParams]);
                    if (!templateBoxResult || templateBoxResult.length === 0) {
                        templateBoxResult = await manager.query(`EXEC dbo.sp_InserirTemplateBox @JsonPares = @0`, [jsonBoxParams]);
                    }
                    const module = new MlModule_entity_1.MlModule();
                    module.idTemplateBox = templateBoxResult[0].IDTEMPLATEBOX;
                    module.idMcm = mcmSalvo.idMcm;
                    module.nrOrder = index + 1;
                    module.bridgeAddr = index + 1;
                    module.bridgeUid = 0;
                    module.dsModule = 'MODULO ' + (index + 1);
                    const moduleSalvo = await manager.save(module);
                    await manager.update(MlModule_entity_1.MlModule, moduleSalvo.idModule, {
                        snModule: moduleSalvo.idModule.toString()
                    });
                    const unidadeLogica = new MlUnidadelogica_entity_1.MlUnidadeLogica();
                    unidadeLogica.idModule = moduleSalvo.idModule;
                    unidadeLogica.dsUnidade = mcmSalvo.dsMcm?.toUpperCase() ?? '';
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
                        where: { idTemplateBox: templateBoxResult[0].IDTEMPLATEBOX },
                        order: { ordem: 'ASC' }
                    });
                    if (TemplateBoxDetails.length !== bloco.length) {
                        throw new Error(`Template ${templateBoxResult[0].IDTEMPLATEBOX} tem ${TemplateBoxDetails.length} box(es) e o bloco tem ${bloco.length}`);
                    }
                    for (const [count, TemplateBoxDetail] of TemplateBoxDetails.entries()) {
                        const boxMcm = new MlBox_entity_1.MlBox();
                        const { isThermal, isHandi, isRegularReservable, tag } = bloco[count];
                        boxMcm.idParametro = (0, box_helper_1.determinarIdParametro)(isThermal, isHandi, isRegularReservable);
                        boxMcm.idUnidadeLogica = unidadeLogicaSalvo.idUnidadeLogica;
                        boxMcm.idTamanhoBox = TemplateBoxDetail.idTamanhoBox;
                        boxMcm.situacao = 0;
                        boxMcm.linha = TemplateBoxDetail.linha;
                        boxMcm.coluna = TemplateBoxDetail.coluna;
                        boxMcm.numero = TemplateBoxDetail.ordem;
                        boxMcm.channel = 0;
                        boxMcm.idTemplateBoxDetail = TemplateBoxDetail.idTemplateBoxDetail;
                        boxMcm.tag = tag;
                        todasAsBoxesMcm.push(boxMcm);
                    }
                }
                if (todasAsBoxesMcm.length > 0)
                    await manager.save(todasAsBoxesMcm);
                const grupoUsuario = new MlGrupoUsuario_entity_1.MlGrupoUsuario();
                grupoUsuario.dsGrupoUsuario = (installMcm.description?.toUpperCase() ?? '') + ' : ' + (mcmSalvo.dsMcm?.toUpperCase() ?? '');
                grupoUsuario.idOwner = installMcm.idOwner;
                grupoUsuario.idUnidadeLogica = firstIdUnidadeLogica;
                const grupoUsuarioSalvo = await manager.save(grupoUsuario);
                const usuario = new MlUsuario_entity_1.MlUsuario();
                usuario.telefone = Math.floor(1000000000 + Math.random() * 9000000000).toString();
                usuario.stUsuario = 0;
                usuario.idStApp = 1;
                usuario.notifyWpp = 0;
                const usuarioSalvo = await manager.save(usuario);
                const enderecoUsuario = new MlEndereco_entity_1.MlEnderecoModel();
                enderecoUsuario.logradouro = enderecoInstall.logradouro?.toUpperCase() ?? '';
                enderecoUsuario.numero = enderecoInstall.numero;
                enderecoUsuario.complemento = enderecoInstall.complemento?.toUpperCase() ?? '';
                enderecoUsuario.bairro = enderecoInstall.bairro?.toUpperCase() ?? '';
                enderecoUsuario.cep = enderecoInstall.cep;
                enderecoUsuario.cidade = new MlCidade_entity_1.MlCidadeModel();
                enderecoUsuario.cidade.idCidade = cidade.idCidade;
                const enderecoUsuarioSalvo = await manager.save(enderecoUsuario);
                const enderecoUsuarioMcm = new MlUsuarioMlEndereco_entity_1.MlUsuarioMlEndereco();
                enderecoUsuarioMcm.idEndereco = enderecoUsuarioSalvo.idEndereco;
                enderecoUsuarioMcm.idMcm = mcmSalvo.idMcm;
                enderecoUsuarioMcm.idUsuario = usuarioSalvo.idUsuario;
                await manager.save(enderecoUsuarioMcm);
                const complementosArray = tiposComplemento.map(tipo => {
                    const complemento = new MlComplemento_entity_1.MlComplemento();
                    complemento.idEndereco = new MlEndereco_entity_1.MlEnderecoModel();
                    complemento.idEndereco.idEndereco = enderecoUsuarioSalvo.idEndereco;
                    complemento.idTipoComplemento = new MlTipoComplemento_entity_1.MlTipoComplemento();
                    complemento.idTipoComplemento.idTipoComplemento = tipo.idTipoComplemento;
                    complemento.ordem = tipo.ordem;
                    return complemento;
                });
                if (complementosArray.length > 0)
                    await manager.save(complementosArray);
                const grupoUsuarioMlUsuario = new MlGrupoUsuario_MlUsuario_entity_1.MlGrupoUsuario_MlUsuario();
                grupoUsuarioMlUsuario.idGrupoUsuario = grupoUsuarioSalvo.idGrupoUsuario;
                grupoUsuarioMlUsuario.idUsuario = usuarioSalvo.idUsuario;
                grupoUsuarioMlUsuario.flUserAdm = 1;
                grupoUsuarioMlUsuario.stUsuario = 0;
                await manager.save(grupoUsuarioMlUsuario);
                return {
                    ...dto,
                    idMcm: mcmSalvo.idMcm,
                    uuidMcm: mcmSalvo.uuidMcm,
                    snMcm: mcmSalvo.snMcm,
                    dhInstalacao: mcmSalvo.dhInstalacao,
                    parametroOperacional: parametrosOperacionaisSalvos.map(p => ({ chave: p.chave, valor: p.valor })),
                    mcmParameter: parametrosMcmSalvos.map(p => ({ chave: p.chave, valor: p.valor })),
                    box: modulosCriados
                };
            }
            catch (error) {
                if (error instanceof appError_1.AppError)
                    throw error;
                const message = mssql_error_translators_1.MssqlErrorTranslator.translate(error);
                throw new Error(message.message);
            }
        });
    }
    async patchModulockerCondoInfo(dto) {
        return await this.dataSource.transaction(async (manager) => {
            try {
                const mcm = await manager.findOne(Modulocker_entity_1.Modulocker, { where: { snMcm: dto.snMcm } });
                if (!mcm)
                    throw new appError_1.AppError('Modulocker inválido', 400);
                const where = dto.uuidInstall ? { id: dto.uuidInstall } : { idx: mcm.idInstall };
                const installMcm = await manager.findOne(condo_entity_1.MlInstall, { where });
                if (!installMcm)
                    throw new appError_1.AppError('Site inválido', 400);
                mcm.snMcm = dto.snMcm?.toUpperCase() ?? mcm.snMcm;
                mcm.dhInstalacao = dto?.dhInstalacao ?? mcm.dhInstalacao;
                mcm.dsMcm = dto.dsMcm?.toUpperCase() ?? mcm.dsMcm;
                mcm.cahtaValidityMin = dto?.cahtaValidityMin ?? mcm.cahtaValidityMin;
                mcm.aprovacaoAutomatica = dto?.aprovacaoAutomatica ?? mcm.aprovacaoAutomatica;
                mcm.flBlockCadeirante = dto?.flBlockCadeirante ?? mcm.flBlockCadeirante;
                mcm.protoBuffer = dto?.protoBuffer ?? mcm.protoBuffer;
                mcm.connId = dto?.connId ?? mcm.connId;
                mcm.ip = dto?.ip ?? mcm.ip;
                mcm.stMcm = dto?.stMcm ?? mcm.stMcm;
                mcm.idInstall = installMcm.idx;
                mcm.isBrokerModulocker = dto?.isBrokerModulocker ?? mcm.isBrokerModulocker;
                mcm.managementnodejs = dto?.managementnodejs ?? 1;
                const mcmSalvo = await manager.save(mcm);
                const paramsOperacionaisDB = await manager.find(MlParametroOperacional_entity_1.MlParametroOperacional, { where: { idMcm: mcmSalvo.idMcm } });
                const paramsMcmDB = await manager.find(MlMcmParameter_entity_1.MlMcmParameter, { where: { idMcm: mcmSalvo.idMcm } });
                const dtoMapOp = new Map((dto.parametroOperacional || []).map(p => [p.chave, p.valor]));
                const dtoMapMcm = new Map((dto.mcmParameter || []).map(p => [p.chave, p.valor]));
                const atualizarParametros = (defaults, dbItems, dtoMap, Entity) => {
                    return Object.entries(defaults).map(([chave, defaultValue]) => {
                        let dbItem = dbItems.find(p => p.chave === chave) || new Entity();
                        dbItem.idMcm = mcmSalvo.idMcm;
                        dbItem.chave = chave;
                        dbItem.valor = dtoMap.get(chave) ?? defaultValue;
                        return dbItem;
                    });
                };
                const listaParametroOperacional = atualizarParametros(parametroOperacional_constants_1.DEFAULT_PARAMETRO_OPERACIONAL, paramsOperacionaisDB, dtoMapOp, MlParametroOperacional_entity_1.MlParametroOperacional);
                const listaParametrosMcm = atualizarParametros(mcmparameters_constants_1.MCM_PARAM_DEFAULTS, paramsMcmDB, dtoMapMcm, MlMcmParameter_entity_1.MlMcmParameter);
                const parametrosOperacionaisSalvos = await manager.save(listaParametroOperacional);
                const parametrosMcmSalvos = await manager.save(listaParametrosMcm);
                if (dtoMapMcm.has("VALIDITY ADD USER TOKEN")) {
                    const valorEnviado = dtoMapMcm.get("VALIDITY ADD USER TOKEN");
                    if (valorEnviado !== undefined && valorEnviado !== null) {
                        const novaValidade = parseInt(String(valorEnviado), 10);
                        if (!isNaN(novaValidade)) {
                            mcmSalvo.cahtaValidityMin = novaValidade;
                            await manager.save(mcmSalvo);
                        }
                    }
                }
                if (dto.box && dto.box.length > 0) {
                    const blocosDeBoxes = [];
                    let blocoAtual = [];
                    for (const box of dto.box) {
                        if (box.slot === 0 && blocoAtual.length > 0) {
                            blocosDeBoxes.push(blocoAtual);
                            blocoAtual = [];
                        }
                        blocoAtual.push(box);
                    }
                    if (blocoAtual.length > 0)
                        blocosDeBoxes.push(blocoAtual);
                    const modulosExistentes = await manager.find(MlModule_entity_1.MlModule, { where: { idMcm: mcmSalvo.idMcm } });
                    const qtdeModulo = modulosExistentes.length;
                    const gavetasExistentes = await manager.query(`
                        SELECT b.idBox, b.tag, b.idParametro 
                        FROM MlBox b
                        INNER JOIN MlUnidadeLogica ul ON b.idUnidadeLogica = ul.idUnidadeLogica
                        INNER JOIN MlModule m ON ul.idModule = m.idModule
                        WHERE m.idMcm = @0
                    `, [mcmSalvo.idMcm]);
                    const tagMapDB = new Map(gavetasExistentes.map((g) => [g.tag, g]));
                    const gavetasParaAtualizar = [];
                    for (const bloco of blocosDeBoxes) {
                        const primeiraTagDoBloco = bloco[0]?.tag;
                        if (tagMapDB.has(primeiraTagDoBloco)) {
                            for (const gavetaDto of bloco) {
                                const gavetaDb = tagMapDB.get(gavetaDto.tag);
                                if (gavetaDb) {
                                    const novoParametro = (0, box_helper_1.determinarIdParametro)(gavetaDto.isThermal, gavetaDto.isHandi, gavetaDto.isRegularReservable);
                                    if (gavetaDb.idParametro !== novoParametro) {
                                        gavetasParaAtualizar.push({ idBox: gavetaDb.idBox, idParametro: novoParametro });
                                    }
                                }
                            }
                        }
                        else {
                            const jsonBoxParams = JSON.stringify(bloco);
                            let templateBoxResult = await manager.query(`EXEC dbo.sp_BuscarTemplateBox @JsonPares = @0`, [jsonBoxParams]);
                            if (!templateBoxResult || templateBoxResult.length === 0) {
                                templateBoxResult = await manager.query(`EXEC dbo.sp_InserirTemplateBox @JsonPares = @0`, [jsonBoxParams]);
                            }
                            const module = new MlModule_entity_1.MlModule();
                            module.idTemplateBox = templateBoxResult[0].IDTEMPLATEBOX;
                            module.idMcm = mcmSalvo.idMcm;
                            module.nrOrder = qtdeModulo + 1;
                            module.bridgeAddr = qtdeModulo + 1;
                            module.bridgeUid = 0;
                            module.dsModule = 'MODULO ' + (qtdeModulo + 1);
                            const moduleSalvo = await manager.save(module);
                            const unidadeLogica = new MlUnidadelogica_entity_1.MlUnidadeLogica();
                            unidadeLogica.idModule = moduleSalvo.idModule;
                            unidadeLogica.dsUnidade = mcmSalvo.dsMcm?.toUpperCase() ?? '';
                            unidadeLogica.idModeloNegocio = 1;
                            const unidadeLogicaSalvo = await manager.save(unidadeLogica);
                            const ownerUnidadeLogica = new MlOwnerUnidadeLogica_entity_1.MlOwnerUnidadeLogica();
                            ownerUnidadeLogica.idOwner = installMcm.idOwner;
                            ownerUnidadeLogica.idUnidadeLogica = unidadeLogicaSalvo.idUnidadeLogica;
                            await manager.save(ownerUnidadeLogica);
                            const TemplateBoxDetails = await manager.find(MlTemplateBoxDetail_entity_1.MlTemplateBoxDetail, {
                                where: { idTemplateBox: templateBoxResult[0].IDTEMPLATEBOX },
                                order: { ordem: 'ASC' }
                            });
                            if (TemplateBoxDetails.length !== bloco.length) {
                                throw new Error(`Template ${templateBoxResult[0].IDTEMPLATEBOX} tem ${TemplateBoxDetails.length} box(es) e o bloco tem ${bloco.length}`);
                            }
                            const novosBoxes = TemplateBoxDetails.map((detail, index) => {
                                const boxMcm = new MlBox_entity_1.MlBox();
                                boxMcm.idParametro = bloco[index].isThermal ? 2 : detail.idParametro;
                                boxMcm.idUnidadeLogica = unidadeLogicaSalvo.idUnidadeLogica;
                                boxMcm.idTamanhoBox = detail.idTamanhoBox;
                                boxMcm.situacao = 0;
                                boxMcm.linha = detail.linha;
                                boxMcm.coluna = detail.coluna;
                                boxMcm.numero = detail.ordem;
                                boxMcm.channel = 0;
                                boxMcm.idTemplateBoxDetail = detail.idTemplateBoxDetail;
                                boxMcm.tag = bloco[index].tag;
                                return boxMcm;
                            });
                            await manager.save(novosBoxes);
                        }
                    }
                    if (gavetasParaAtualizar.length > 0) {
                        await Promise.all(gavetasParaAtualizar.map(b => manager.update(MlBox_entity_1.MlBox, b.idBox, { idParametro: b.idParametro })));
                    }
                }
                const modulosQuery = await manager.query(`
                SELECT 
                    m.dsModule, 
                    ul.uuidUnidadeLogica
                FROM MLMODULE m WITH(NOLOCK)
                JOIN MLUNIDADELOGICA ul WITH(NOLOCK) ON m.idModule = ul.idModule
                WHERE m.idMcm = @0
                ORDER BY m.nrOrder ASC
            `, [mcmSalvo.idMcm]);
                const modulosRetorno = modulosQuery.map(mod => ({
                    dsModule: mod.dsModule,
                    uuidUnidadeLogica: mod.uuidUnidadeLogica
                }));
                return {
                    ...dto,
                    idMcm: mcmSalvo.idMcm,
                    dsMcm: mcmSalvo.dsMcm,
                    uuidMcm: mcmSalvo.uuidMcm,
                    snMcm: mcmSalvo.snMcm,
                    dhInstalacao: mcmSalvo.dhInstalacao,
                    box: modulosRetorno,
                    parametroOperacional: parametrosOperacionaisSalvos.map(p => ({
                        chave: p.chave,
                        valor: p.valor
                    })),
                    mcmParameter: parametrosMcmSalvos.map(p => ({
                        chave: p.chave,
                        valor: p.valor
                    }))
                };
            }
            catch (error) {
                if (error instanceof appError_1.AppError)
                    throw error;
                const message = mssql_error_translators_1.MssqlErrorTranslator.translate(error);
                throw new Error(message.message);
            }
        });
    }
    async deleteModulocker(uuidMcm) {
        try {
            await this.dataSource.query(`EXEC dbo.sp_DeletarModulocker @uuidMcm = @0`, [uuidMcm]);
        }
        catch (error) {
            if (error instanceof appError_1.AppError) {
                throw error;
            }
            const message = mssql_error_translators_1.MssqlErrorTranslator.translate(error);
            throw new Error(message.message);
        }
    }
    async processKeepAlive(snMcm) {
        try {
            const sqlGetMcm = `
            SELECT M.IDMCM, MP.VALOR 
            FROM MLMCM M WITH(NOLOCK)
            LEFT JOIN MLMCMPARAMETER MP WITH(NOLOCK) ON (M.IDMCM = MP.IDMCM AND MP.CHAVE = @0) 
            WHERE M.SNMCM = @1
            `;
            const result = await this.dataSource.query(sqlGetMcm, [this.CHAVE, snMcm]);
            if (!result || result.length === 0) {
                return null;
            }
            if (!result[0].VALOR) {
                return null;
            }
            const nValor = parseInt(result[0].VALOR, 10);
            if (nValor !== 1) {
                return null;
            }
            const dttoken = this.getFormattedDate();
            const msg = `${result[0].IDMCM},${dttoken}`;
            const iv = crypto.randomBytes(16);
            let paddedMsg = msg;
            const remainder = paddedMsg.length % 8;
            if (remainder !== 0) {
                paddedMsg += '\0'.repeat(8 - remainder);
            }
            const cipher = crypto.createCipheriv('aes-256-cbc', (0, chave_box_1.chaveBoxDelphi)(), iv);
            cipher.setAutoPadding(false);
            let encryptedBuffer = cipher.update(paddedMsg, 'utf16le');
            encryptedBuffer = Buffer.concat([encryptedBuffer, cipher.final()]);
            const payloadBuffer = Buffer.concat([iv, encryptedBuffer]);
            const token = payloadBuffer.toString('base64');
            return token;
        }
        catch (error) {
            return null;
        }
    }
    getFormattedDate() {
        const now = new Date();
        const pad = (n, width) => n.toString().padStart(width, '0');
        return (pad(now.getFullYear(), 4) +
            pad(now.getMonth() + 1, 2) +
            pad(now.getDate(), 2) +
            pad(now.getHours(), 2) +
            pad(now.getMinutes(), 2) +
            pad(now.getSeconds(), 2) +
            pad(now.getMilliseconds(), 3));
    }
    async importModulockerCondo(uuidInstall) {
        try {
            const installMcm = await this.mlInstallRepo.findOne({
                where: { id: uuidInstall }
            });
            if (!installMcm) {
                throw new appError_1.AppError('Site inválido', 400);
            }
            const mcmRepo = this.dataSource.getRepository(Modulocker_entity_1.Modulocker);
            const mcms = await mcmRepo.find({
                where: { idInstall: installMcm.idx }
            });
            if (!mcms || mcms.length === 0) {
                throw new appError_1.AppError('Nenhum Modulocker encontrado para o condomínio', 404);
            }
            const parametroOpRepo = this.dataSource.getRepository(MlParametroOperacional_entity_1.MlParametroOperacional);
            const mcmParameterRepo = this.dataSource.getRepository(MlMcmParameter_entity_1.MlMcmParameter);
            const resultadoMcmPromessas = mcms.map(async (mcm) => {
                const [parametrosOp, parametrosMcm] = await Promise.all([
                    parametroOpRepo.find({ where: { idMcm: mcm.idMcm } }),
                    mcmParameterRepo.find({ where: { idMcm: mcm.idMcm } })
                ]);
                const boxesQuery = await this.dataSource.query(`
                SELECT 
                    m.nrOrder,
                    b.tag,
                    b.idParametro,
                    b.numero
                FROM MLMODULE m WITH(NOLOCK)
                JOIN MLUNIDADELOGICA ul WITH(NOLOCK) ON m.idModule = ul.idModule
                JOIN MLBOX b WITH(NOLOCK) ON b.idUnidadeLogica = ul.idUnidadeLogica
                WHERE m.idMcm = @0
                ORDER BY m.nrOrder ASC, b.numero ASC
            `, [mcm.idMcm]);
                let moduloAtual = -1;
                let slotCounter = 0;
                const boxesFormatados = boxesQuery.map((b) => {
                    if (b.nrOrder !== moduloAtual) {
                        moduloAtual = b.nrOrder;
                        slotCounter = 0;
                    }
                    else {
                        slotCounter++;
                    }
                    const isThermal = [2, 9, 10].includes(b.idParametro);
                    const isHandi = [8, 9, 10].includes(b.idParametro);
                    const isRegularReservable = [7, 10].includes(b.idParametro);
                    return {
                        slot: slotCounter,
                        tag: b.tag,
                        isThermal: isThermal,
                        isHandi: isHandi,
                        isRegularReservable: isRegularReservable
                    };
                });
                return {
                    uuidInstall: installMcm.id,
                    uuidMcm: mcm.uuidMcm,
                    snMcm: mcm.snMcm,
                    dsMcm: mcm.dsMcm,
                    dhInstalacao: mcm.dhInstalacao,
                    cahtaValidityMin: mcm.cahtaValidityMin,
                    aprovacaoAutomatica: mcm.aprovacaoAutomatica,
                    flBlockCadeirante: mcm.flBlockCadeirante,
                    protoBuffer: mcm.protoBuffer,
                    connId: mcm.connId,
                    ip: mcm.ip,
                    stMcm: mcm.stMcm,
                    isBrokerModulocker: mcm.isBrokerModulocker,
                    managementnodejs: mcm.managementnodejs,
                    idMcm: mcm.idMcm,
                    parametroOperacional: parametrosOp.map(p => ({ chave: p.chave, valor: p.valor })),
                    mcmParameter: parametrosMcm.map(p => ({ chave: p.chave, valor: p.valor })),
                    box: boxesFormatados
                };
            });
            return await Promise.all(resultadoMcmPromessas);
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
exports.ModulockerService = ModulockerService;
exports.ModulockerService = ModulockerService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(MlMcm_entity_1.MlMcm, database_con_names_1.DatabaseConnection.Legacy)),
    __param(1, (0, typeorm_1.InjectRepository)(condo_entity_1.MlInstall, database_con_names_1.DatabaseConnection.Legacy)),
    __param(2, (0, typeorm_1.InjectRepository)(MlOwner_entity_1.MlOwner, database_con_names_1.DatabaseConnection.Legacy)),
    __param(3, (0, typeorm_1.InjectRepository)(MlEndereco_entity_1.MlEnderecoModel, database_con_names_1.DatabaseConnection.Legacy)),
    __param(4, (0, typeorm_1.InjectRepository)(MlOwnerMlTipoComplemento_entity_1.MlOwnerMlTipoComplemento, database_con_names_1.DatabaseConnection.Legacy)),
    __param(5, (0, typeorm_1.InjectRepository)(MlTemplateBoxDetail_entity_1.MlTemplateBoxDetail, database_con_names_1.DatabaseConnection.Legacy)),
    __param(6, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], ModulockerService);
//# sourceMappingURL=modulocker.service.js.map