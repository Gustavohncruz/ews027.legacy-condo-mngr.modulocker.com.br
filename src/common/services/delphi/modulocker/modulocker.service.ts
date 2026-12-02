import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { MlMcm } from "src/common/models/delphi/MlMcm/MlMcm.entity";
import { ListLegacyModulockerRequestDTO, MLegacyCondoInfo } from "src/components/ec010.types.modulocker.com.br/legacy-modulocker/legacy-modulocker.interface";
import { FilterData } from "src/components/ec018.query-filter.modulocker.com.br/core/filter-extractor.decorator";
import { ListAndCountService } from "src/components/list-and-count/list-and-count.service";
import { MssqlErrorTranslator } from "src/components/list-and-count/mssql-error-translators";
import { QueryFormaterInterface } from "src/components/ec010.types.modulocker.com.br/condo-admin/query-result.interface";
import { DataSource, In, Repository } from "typeorm";
import { Modulocker } from "src/common/models/delphi/MlMcm/Modulocker.entity";
import { MlEnderecoModel } from "src/common/models/delphi/MlEndereco/MlEndereco.entity";
import { MlCidadeModel } from "src/common/models/delphi/MlEndereco/MlCidade.entity";
import { MlInstall } from "src/common/models/delphi/Condo/condo.entity";
import { MlOwner } from "src/common/models/delphi/MlOwner/MlOwner.entity";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { MlOwnerMlTipoComplemento } from "src/common/models/delphi/MlOwnerMlTipoComplemento/MlOwnerMlTipoComplemento.entity";
import { MlMcmMlTipoComplemento } from "src/common/models/delphi/MlMcmMlTipoComplemento/MlMcmMlTipoComplemento.entity";
import { MlMcmParameter } from "src/common/models/delphi/MlMcmParameter/MlMcmParameter.entity";
import { MCM_PARAM_DEFAULTS } from "src/common/constants/mcmparameters.constants";
import { MlModule } from "src/common/models/delphi/MlModule/MlModule.entity";
import { MlUnidadeLogica } from "src/common/models/delphi/MlUnidadeLogica/MlUnidadelogica.entity";
import { MlBox } from "src/common/models/delphi/MlBox/MlBox.entity";
import { MlTemplateBoxDetail } from "src/common/models/delphi/MlTemplateBoxDetail/MlTemplateBoxDetail.entity";
import { MlGrupoUsuario } from "src/common/models/delphi/MlGrupoUsuario/MlGrupoUsuario.entity";
import { MlUsuario } from "src/common/models/delphi/MlUsuario/MlUsuario.entity";
import { MlGrupoUsuario_MlUsuario } from "src/common/models/delphi/MlGrupoUsuario_MlUsuario/MlGrupoUsuario_MlUsuario.entity";
import { MlParame } from "src/common/models/delphi/MlParame/MlParame.entity";
import { MlUsuarioMlEndereco } from "src/common/models/delphi/MlUsuarioMlEndereco/MlUsuarioMlEndereco.entity";
import { MlComplemento } from "src/common/models/delphi/MlComplemento/MlComplemento.entity";
import { MlOwnerUnidadeLogica } from "src/common/models/delphi/MlOwnerUnidadeLogica/MlOwnerUnidadeLogica.entity";
import { MlTipoComplemento } from "src/common/models/delphi/MlTipoComplemento/MlTipoComplemento.entity";
import { MlParametroOperacional } from "src/common/models/delphi/MlParametroOperacional/MlParametroOperacional.entity";
import { DEFAULT_PARAMETRO_OPERACIONAL } from "src/common/constants/parametroOperacional.constants";
import { AppError } from "src/common/exceptions/appError";
import { ModulockerInsertDTO } from "src/common/controllers/modulocker/types/modulocker-insert.dto";
import { TemplateNodeInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/templateNode/templateNode.interface";
import { ModulockerPatchDTO } from "src/common/controllers/modulocker/types/modulocker-update.dto";
import { TemplateNodeUpdateInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/templateNode/templateNodeUpdate.interface";
import * as crypto from 'crypto';
import { determinarIdParametro } from "src/common/helper/box.helper";
import { chaveBoxDelphi } from "src/common/services/delphi/crypto/chave-box";

@Injectable()
export class ModulockerService extends ListAndCountService<MlMcm> {

    protected entityClass: any;

    private readonly CHAVE = 'VIEW QRCODE';

    constructor(
        @InjectRepository(MlMcm, DatabaseConnection.Legacy)
        private readonly mlMcmRepo: Repository<MlMcm>,
        @InjectRepository(MlInstall, DatabaseConnection.Legacy)
        private readonly mlInstallRepo: Repository<MlInstall>,
        @InjectRepository(MlOwner, DatabaseConnection.Legacy)
        private readonly mlOwnerRepo: Repository<MlOwner>,
        @InjectRepository(MlEnderecoModel, DatabaseConnection.Legacy)
        private readonly mlEnderecoRepo: Repository<MlEnderecoModel>,
        @InjectRepository(MlOwnerMlTipoComplemento, DatabaseConnection.Legacy)
        private readonly mlOwnerMlTipoComplementoRepo: Repository<MlOwnerMlTipoComplemento>,
        @InjectRepository(MlTemplateBoxDetail, DatabaseConnection.Legacy)
        private readonly mlTemplateBoxDetailRepo: Repository<MlTemplateBoxDetail>,

        @InjectDataSource(DatabaseConnection.Legacy)
        private dataSource: DataSource
    ) {
        super();
        this.repository = mlMcmRepo;
        this.entityClass = MlMcm;
        this.relations = [

        ]
    }

    /**
     * @brief faz a validação dos filtros
     * @param filter 
     * @returns 
     */
    private validaFilter(filter: FilterData): FilterData {
        if (filter === undefined) {
            filter = {
                where: {},
                skip: 0,
                take: 100,
                ordenation: {}
            };

        } else {
            if (filter?.where === undefined) filter.where = {}
            if (filter?.ordenation === undefined) filter.ordenation = {};
            if (filter?.take === undefined) filter.take = 100;
            if (filter?.skip === undefined) filter.skip = 0;
        }

        return filter;
    }

    /**
     * @brief consulta os modulockers do sistema
     * @param filter 
     * @returns 
     */
    async list(filter: FilterData): Promise<QueryFormaterInterface> {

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
        }
    }

    /**
     * @brief faz a contagem
     * @param filter 
     * @returns 
     */
    async count(filter: FilterData): Promise<number> {

        filter = this.validaFilter(filter);

        return await this.mlMcmRepo.count({
            where: filter.where,
            skip: filter.skip,
            take: filter.take,
            order: filter.ordenation,
        })
    }


    /**
     * @brief pesquisa o modulocker pelo serial number
     * @param serialNumber 
     * @returns 
     */
    async findBySerialNumber(serialNumber: string): Promise<MlMcm> {

        let modulocker: MlMcm = await this.mlMcmRepo.findOne({
            where: {
                snMcm: serialNumber
            },
            relations: [
                'endereco.cidade.uf',
                'condo'
            ]
        })

        if (!modulocker)
            throw new Error('Não existe modulocker com o serialnumber informado ' + serialNumber);

        modulocker.descriptionMcm = `${modulocker.condo?.description}: ${modulocker.descriptionMcm}`;

        delete modulocker.condo;

        return modulocker;
    }

    async findByCondoId(condoId: string): Promise<MlMcm[]> {
        let modulockers: MlMcm[] = await this.mlMcmRepo.find({
            where: {
                condo: { id: condoId }
            },
            relations: [
                'endereco.cidade.uf',
                'condo'
            ]
        })
        return modulockers;
    }

    /**
     * @brief retorna os modulocker pela lista de serial number
     * @param serialNumber 
     * @returns 
     */
    async listBySerialNumbers(dto: ListLegacyModulockerRequestDTO): Promise<MlMcm[]> {

        let modulockers: MlMcm[] = await this.mlMcmRepo.find({
            where: {
                snMcm: In(dto.serialNumbers)
            },
            relations: [
                'endereco.cidade.uf',
                'condo'
            ]
        })

        if (!modulockers)
            throw new Error('Falha ao buscar Modulockers');

        Logger.debug('Modulockers -> ' + JSON.stringify(modulockers, undefined, 2));

        return modulockers;
    }

    /**
     * @brief atualiza as propriedades do Modulocker no contexto da aplicação condomínios
     */
    async updateModulockerCondoInfo(data: MLegacyCondoInfo): Promise<MlMcm> {

        if (data === undefined || data === null) throw new Error('Parametros inválidos');

        const modulocker = await this.repository.findOne({
            where: {
                uuidMcm: data.id,
            }
        });

        if (modulocker === undefined || modulocker === null) throw new Error('Modulocker inválido')

        try {

            if (data?.description) modulocker.descriptionMcm = data.description;
            if (data?.observation) modulocker.observation = data.observation;
            if (data?.enableOfflinePickup) modulocker.enableOfflinePickup = data.enableOfflinePickup;
            if (data?.validityMinutes) modulocker.validityMinutes = data.validityMinutes;
            if (data?.isBrokerModulocker) modulocker.isBrokerModulocker = data.isBrokerModulocker;

            return await this.mlMcmRepo.save(modulocker, { reload: true, })

        } catch (error) {
            const translated = MssqlErrorTranslator.translate(error);
            throw new Error(translated.message);
        }
    }

    /**
     * @brief Insere Modulocker
     */
    async insertModulockerCondoInfo(dto: ModulockerInsertDTO): Promise<any> {
        return await this.dataSource.transaction(async (manager) => {
            try {
                const installMcm = await manager.findOne(MlInstall, {
                    where: { id: dto.uuidInstall }
                });

                if (!installMcm) throw new AppError('Site inválido', 400);

                if (!installMcm.idOwner || installMcm.idOwner <= 0) {
                    throw new AppError('Owner não informado ou inválido na instalação', 400);
                }

                const [ownerInstall, tiposComplemento] = await Promise.all([
                    manager.findOne(MlOwner, { where: { idOwner: installMcm.idOwner } }),
                    manager.find(MlOwnerMlTipoComplemento, { where: { idOwner: installMcm.idOwner } })
                ]);

                if (!ownerInstall) throw new AppError('Owner não encontrado', 204);

                if (!tiposComplemento || tiposComplemento.length === 0) {
                    throw new AppError('Tipo de complemento não definido', 400);
                }

                const enderecoInstall = await manager.findOne(MlEnderecoModel, {
                    where: { idEndereco: ownerInstall.idEndereco },
                    relations: ['cidade']
                });

                if (!enderecoInstall) throw new AppError('Endereço não encontrado', 204);

                const cidade = await manager.findOne(MlCidadeModel, {
                    where: { dsCidade: enderecoInstall.cidade.dsCidade }
                });

                if (!cidade) throw new AppError('Cidade não encontrada', 204);

                const endereco = new MlEnderecoModel();
                endereco.logradouro = enderecoInstall.logradouro?.toUpperCase() ?? '';
                endereco.numero = enderecoInstall.numero;
                endereco.complemento = enderecoInstall.complemento?.toUpperCase() ?? '';
                endereco.bairro = enderecoInstall.bairro?.toUpperCase() ?? '';
                endereco.cep = enderecoInstall.cep;
                endereco.cidade = new MlCidadeModel();
                endereco.cidade.idCidade = cidade.idCidade;

                const enderecoMcm = await manager.save(endereco);

                const dtNow = new Date();
                const mcm = new Modulocker();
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

                const parame = new MlParame();
                parame.chave = 'IDMCM MONITOR ONLINE STATUS';
                parame.valor = mcmSalvo.idMcm.toString();
                await manager.save(parame);

                // Bulk Insert para tiposComplementoMcm
                const tiposComplementoMcmArray = tiposComplemento.map(tipo => {
                    const tipoComplementoMcm = new MlMcmMlTipoComplemento();
                    tipoComplementoMcm.idTipoComplemento = tipo.idTipoComplemento;
                    tipoComplementoMcm.ordem = tipo.ordem;
                    tipoComplementoMcm.idMcm = mcmSalvo.idMcm;
                    return tipoComplementoMcm;
                });

                if (tiposComplementoMcmArray.length > 0) await manager.save(tiposComplementoMcmArray);

                const dtoMapParametroOperacional = new Map((dto.parametroOperacional || []).map(p => [p.chave, p.valor]));

                const listaParametroOperacional = Object.entries(DEFAULT_PARAMETRO_OPERACIONAL).map(([chave, defaultValue]) => {
                    const mcmParametroOperacional = new MlParametroOperacional();
                    mcmParametroOperacional.idMcm = mcmSalvo.idMcm;
                    mcmParametroOperacional.chave = chave;
                    mcmParametroOperacional.valor = dtoMapParametroOperacional.get(chave) ?? defaultValue;
                    return mcmParametroOperacional;
                });

                const parametrosOperacionaisSalvos = await manager.save(listaParametroOperacional);

                const dtoMap = new Map((dto.mcmParameter || []).map(p => [p.chave, p.valor]));

                const lista = Object.entries(MCM_PARAM_DEFAULTS).map(([chave, defaultValue]) => {
                    const mcmParameter = new MlMcmParameter();
                    mcmParameter.idMcm = mcmSalvo.idMcm;
                    mcmParameter.chave = chave;
                    mcmParameter.valor = dtoMap.get(chave) ?? defaultValue;
                    return mcmParameter;
                });

                const parametrosMcmSalvos = await manager.save(lista);

                const blocosDeBoxes: TemplateNodeInterface[][] = [];
                let blocoAtual: TemplateNodeInterface[] = [];

                for (const box of dto.box) {
                    if (box.slot === 0 && blocoAtual.length > 0) {
                        blocosDeBoxes.push(blocoAtual);
                        blocoAtual = [];
                    }

                    if (box.tag === 65535){
                        box.tag = 255;
                    }
                    
                    blocoAtual.push(box);
                }
                if (blocoAtual.length > 0) blocosDeBoxes.push(blocoAtual);

                let firstIdUnidadeLogica = 0;
                const modulosCriados: any[] = [];

                // Para salvar os Boxes tudo de uma vez fora do loop
                const todasAsBoxesMcm: MlBox[] = [];

                for (const [index, bloco] of blocosDeBoxes.entries()) {
                    const jsonBoxParams = JSON.stringify(bloco);

                    let templateBoxResult = await manager.query(
                        `EXEC dbo.sp_BuscarTemplateBox @JsonPares = @0`,
                        [jsonBoxParams]
                    ) as { IDTEMPLATEBOX: number }[];

                    if (!templateBoxResult || templateBoxResult.length === 0) {
                        templateBoxResult = await manager.query(
                            `EXEC dbo.sp_InserirTemplateBox @JsonPares = @0`,
                            [jsonBoxParams]
                        ) as { IDTEMPLATEBOX: number }[];
                    }

                    const module = new MlModule();
                    module.idTemplateBox = templateBoxResult[0].IDTEMPLATEBOX;
                    module.idMcm = mcmSalvo.idMcm;
                    module.nrOrder = index + 1;
                    module.bridgeAddr = index + 1;
                    module.bridgeUid = 0;
                    module.dsModule = 'MODULO ' + (index + 1);

                    const moduleSalvo = await manager.save(module);

                    await manager.update(MlModule, moduleSalvo.idModule, {
                        snModule: moduleSalvo.idModule.toString()
                    });

                    const unidadeLogica = new MlUnidadeLogica();
                    unidadeLogica.idModule = moduleSalvo.idModule;
                    unidadeLogica.dsUnidade = mcmSalvo.dsMcm?.toUpperCase() ?? '';
                    unidadeLogica.idModeloNegocio = 1;

                    const unidadeLogicaSalvo = await manager.save(unidadeLogica);

                    modulosCriados.push({
                        dsModule: moduleSalvo.dsModule,
                        uuidUnidadeLogica: unidadeLogicaSalvo.uuidUnidadeLogica
                    });

                    const ownerUnidadeLogica = new MlOwnerUnidadeLogica();
                    ownerUnidadeLogica.idOwner = installMcm.idOwner;
                    ownerUnidadeLogica.idUnidadeLogica = unidadeLogicaSalvo.idUnidadeLogica;
                    await manager.save(ownerUnidadeLogica);

                    if (firstIdUnidadeLogica === 0) { firstIdUnidadeLogica = unidadeLogicaSalvo.idUnidadeLogica; }

                    // `ORDEM` é a posição do box dentro do template, e é a mesma ordem em
                    // que `bloco` foi serializado para a sp que criou os details. O
                    // pareamento abaixo é posicional, então sem esta ordenação o SQL Server
                    // pode devolver os details em outra ordem e o `tag` — inclusive o 255 do
                    // HMI — vai parar na geometria errada.
                    const TemplateBoxDetails = await manager.find(MlTemplateBoxDetail, {
                        where: { idTemplateBox: templateBoxResult[0].IDTEMPLATEBOX },
                        order: { ordem: 'ASC' }
                    });

                    if (TemplateBoxDetails.length !== bloco.length) {
                        throw new Error(
                            `Template ${templateBoxResult[0].IDTEMPLATEBOX} tem ${TemplateBoxDetails.length} box(es) e o bloco tem ${bloco.length}`
                        );
                    }

                    // Array global
                    for (const [count, TemplateBoxDetail] of TemplateBoxDetails.entries()) {
                        const boxMcm = new MlBox();
                        const { isThermal, isHandi, isRegularReservable, tag } = bloco[count];

                        boxMcm.idParametro = determinarIdParametro(isThermal, isHandi, isRegularReservable);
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

                // Salva todos os boxes
                if (todasAsBoxesMcm.length > 0) await manager.save(todasAsBoxesMcm);

                const grupoUsuario = new MlGrupoUsuario();
                grupoUsuario.dsGrupoUsuario = (installMcm.description?.toUpperCase() ?? '') + ' : ' + (mcmSalvo.dsMcm?.toUpperCase() ?? '');
                grupoUsuario.idOwner = installMcm.idOwner;
                grupoUsuario.idUnidadeLogica = firstIdUnidadeLogica;
                const grupoUsuarioSalvo = await manager.save(grupoUsuario);

                const usuario = new MlUsuario();
                usuario.telefone = Math.floor(1000000000 + Math.random() * 9000000000).toString();
                usuario.stUsuario = 0;
                usuario.idStApp = 1;
                usuario.notifyWpp = 0;
                const usuarioSalvo = await manager.save(usuario);

                const enderecoUsuario = new MlEnderecoModel();
                enderecoUsuario.logradouro = enderecoInstall.logradouro?.toUpperCase() ?? '';
                enderecoUsuario.numero = enderecoInstall.numero;
                enderecoUsuario.complemento = enderecoInstall.complemento?.toUpperCase() ?? '';
                enderecoUsuario.bairro = enderecoInstall.bairro?.toUpperCase() ?? '';
                enderecoUsuario.cep = enderecoInstall.cep;
                enderecoUsuario.cidade = new MlCidadeModel();
                enderecoUsuario.cidade.idCidade = cidade.idCidade;
                const enderecoUsuarioSalvo = await manager.save(enderecoUsuario);

                const enderecoUsuarioMcm = new MlUsuarioMlEndereco();
                enderecoUsuarioMcm.idEndereco = enderecoUsuarioSalvo.idEndereco;
                enderecoUsuarioMcm.idMcm = mcmSalvo.idMcm;
                enderecoUsuarioMcm.idUsuario = usuarioSalvo.idUsuario;
                await manager.save(enderecoUsuarioMcm);

                // Bulk Insert de Complementos do Usuário
                const complementosArray = tiposComplemento.map(tipo => {
                    const complemento = new MlComplemento();
                    complemento.idEndereco = new MlEnderecoModel();
                    complemento.idEndereco.idEndereco = enderecoUsuarioSalvo.idEndereco;
                    complemento.idTipoComplemento = new MlTipoComplemento();
                    complemento.idTipoComplemento.idTipoComplemento = tipo.idTipoComplemento;
                    complemento.ordem = tipo.ordem;
                    return complemento;
                });
                if (complementosArray.length > 0) await manager.save(complementosArray);

                const grupoUsuarioMlUsuario = new MlGrupoUsuario_MlUsuario();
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

            } catch (error) {
                if (error instanceof AppError) throw error;
                const message = MssqlErrorTranslator.translate(error);
                throw new Error(message.message);
            }
        });
    }

    async patchModulockerCondoInfo(dto: ModulockerPatchDTO): Promise<any> {
        return await this.dataSource.transaction(async (manager) => {
            try {
                const mcm = await manager.findOne(Modulocker, { where: { snMcm: dto.snMcm } });
                if (!mcm) throw new AppError('Modulocker inválido', 400);

                const where = dto.uuidInstall ? { id: dto.uuidInstall } : { idx: mcm.idInstall };
                const installMcm = await manager.findOne(MlInstall, { where });
                if (!installMcm) throw new AppError('Site inválido', 400);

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

                const paramsOperacionaisDB = await manager.find(MlParametroOperacional, { where: { idMcm: mcmSalvo.idMcm } });
                const paramsMcmDB = await manager.find(MlMcmParameter, { where: { idMcm: mcmSalvo.idMcm } });

                const dtoMapOp = new Map((dto.parametroOperacional || []).map(p => [p.chave, p.valor]));
                const dtoMapMcm = new Map((dto.mcmParameter || []).map(p => [p.chave, p.valor]));

                const atualizarParametros = (defaults: any, dbItems: any[], dtoMap: Map<string, any>, Entity: any) => {
                    return Object.entries(defaults).map(([chave, defaultValue]) => {
                        let dbItem = dbItems.find(p => p.chave === chave) || new Entity();
                        dbItem.idMcm = mcmSalvo.idMcm;
                        dbItem.chave = chave;
                        dbItem.valor = dtoMap.get(chave) ?? defaultValue;
                        return dbItem;
                    });
                };

                const listaParametroOperacional = atualizarParametros(DEFAULT_PARAMETRO_OPERACIONAL, paramsOperacionaisDB, dtoMapOp, MlParametroOperacional);
                const listaParametrosMcm = atualizarParametros(MCM_PARAM_DEFAULTS, paramsMcmDB, dtoMapMcm, MlMcmParameter);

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
                    // Separa em blocos
                    const blocosDeBoxes: TemplateNodeUpdateInterface[][] = [];
                    let blocoAtual: TemplateNodeUpdateInterface[] = [];

                    for (const box of dto.box) {
                        if (box.slot === 0 && blocoAtual.length > 0) {
                            blocosDeBoxes.push(blocoAtual);
                            blocoAtual = [];
                        }
                        blocoAtual.push(box);
                    }

                    if (blocoAtual.length > 0) blocosDeBoxes.push(blocoAtual);

                    // Busca todas as tags e módulos existentes do MCM de uma vez para checagem em memória
                    const modulosExistentes = await manager.find(MlModule, { where: { idMcm: mcmSalvo.idMcm } });
                    const qtdeModulo = modulosExistentes.length;

                    interface IGavetaDb {
                        idBox: number;
                        tag: number;
                        idParametro: number;
                    }
                    // Mapeia todas as gavetas existentes por TAG
                    const gavetasExistentes = await manager.query(`
                        SELECT b.idBox, b.tag, b.idParametro 
                        FROM MlBox b
                        INNER JOIN MlUnidadeLogica ul ON b.idUnidadeLogica = ul.idUnidadeLogica
                        INNER JOIN MlModule m ON ul.idModule = m.idModule
                        WHERE m.idMcm = @0
                    `, [mcmSalvo.idMcm]) as IGavetaDb[];
                    const tagMapDB = new Map<number, IGavetaDb>(gavetasExistentes.map((g: any) => [g.tag, g]));

                    const gavetasParaAtualizar = [];

                    for (const bloco of blocosDeBoxes) {
                        const primeiraTagDoBloco = bloco[0]?.tag;

                        if (tagMapDB.has(primeiraTagDoBloco)) {
                            for (const gavetaDto of bloco) {
                                const gavetaDb = tagMapDB.get(gavetaDto.tag);
                                if (gavetaDb) {
                                    const novoParametro = determinarIdParametro(gavetaDto.isThermal, gavetaDto.isHandi, gavetaDto.isRegularReservable);

                                    if (gavetaDb.idParametro !== novoParametro) {
                                        gavetasParaAtualizar.push({ idBox: gavetaDb.idBox, idParametro: novoParametro });
                                    }
                                }
                            }
                        } else {
                            const jsonBoxParams = JSON.stringify(bloco);

                            let templateBoxResult = await manager.query(`EXEC dbo.sp_BuscarTemplateBox @JsonPares = @0`, [jsonBoxParams]);
                            if (!templateBoxResult || templateBoxResult.length === 0) {
                                templateBoxResult = await manager.query(`EXEC dbo.sp_InserirTemplateBox @JsonPares = @0`, [jsonBoxParams]);
                            }

                            const module = new MlModule();
                            module.idTemplateBox = templateBoxResult[0].IDTEMPLATEBOX;
                            module.idMcm = mcmSalvo.idMcm;
                            module.nrOrder = qtdeModulo + 1;
                            module.bridgeAddr = qtdeModulo + 1;
                            module.bridgeUid = 0;
                            module.dsModule = 'MODULO ' + (qtdeModulo + 1);
                            const moduleSalvo = await manager.save(module);

                            //await manager.update(MlModule, moduleSalvo.idModule, { snModule: moduleSalvo.idModule.toString() });

                            const unidadeLogica = new MlUnidadeLogica();
                            unidadeLogica.idModule = moduleSalvo.idModule;
                            unidadeLogica.dsUnidade = mcmSalvo.dsMcm?.toUpperCase() ?? '';
                            unidadeLogica.idModeloNegocio = 1;
                            const unidadeLogicaSalvo = await manager.save(unidadeLogica);

                            const ownerUnidadeLogica = new MlOwnerUnidadeLogica();
                            ownerUnidadeLogica.idOwner = installMcm.idOwner;
                            ownerUnidadeLogica.idUnidadeLogica = unidadeLogicaSalvo.idUnidadeLogica;
                            await manager.save(ownerUnidadeLogica);

                            // Mesmo pareamento posicional de `insertModulockerCondoInfo`:
                            // sem ordenar por `ORDEM`, o `tag` cai na geometria errada.
                            const TemplateBoxDetails = await manager.find(MlTemplateBoxDetail, {
                                where: { idTemplateBox: templateBoxResult[0].IDTEMPLATEBOX },
                                order: { ordem: 'ASC' }
                            });

                            if (TemplateBoxDetails.length !== bloco.length) {
                                throw new Error(
                                    `Template ${templateBoxResult[0].IDTEMPLATEBOX} tem ${TemplateBoxDetails.length} box(es) e o bloco tem ${bloco.length}`
                                );
                            }

                            const novosBoxes = TemplateBoxDetails.map((detail, index) => {
                                const boxMcm = new MlBox();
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

                    // Salva atualizações das gavetas em lote, se houver
                    if (gavetasParaAtualizar.length > 0) {
                        await Promise.all(gavetasParaAtualizar.map(b => manager.update(MlBox, b.idBox, { idParametro: b.idParametro })));
                    }
                }

                interface IModulosQueryResult {
                    dsModule: string;
                    uuidUnidadeLogica: string;
                }

                const modulosQuery = await manager.query(`
                SELECT 
                    m.dsModule, 
                    ul.uuidUnidadeLogica
                FROM MLMODULE m WITH(NOLOCK)
                JOIN MLUNIDADELOGICA ul WITH(NOLOCK) ON m.idModule = ul.idModule
                WHERE m.idMcm = @0
                ORDER BY m.nrOrder ASC
            `, [mcmSalvo.idMcm]) as IModulosQueryResult[];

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

            } catch (error) {
                if (error instanceof AppError) throw error;
                const message = MssqlErrorTranslator.translate(error);
                throw new Error(message.message);
            }
        });
    }

    /**
     * @brief Deleta o Modulocker
     * @param uuidMcm 
     * @returns 
     */

    async deleteModulocker(uuidMcm: string): Promise<any> {

        try {
            await this.dataSource.query(
                `EXEC dbo.sp_DeletarModulocker @uuidMcm = @0`,
                [uuidMcm]
            );

        } catch (error) {

            if (error instanceof AppError) {
                throw error;
            }

            const message = MssqlErrorTranslator.translate(error);
            throw new Error(message.message);
        }

    }

    async processKeepAlive(snMcm: string): Promise<string | null> {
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

            // Geração da Data no formato: YYYYMMDDhhnnsszzz
            const dttoken = this.getFormattedDate();

            const msg = `${result[0].IDMCM},${dttoken}`;

            //O Delphi espera que o IV venha embutido na mensagem
            const iv = crypto.randomBytes(16);

            let paddedMsg = msg;
            const remainder = paddedMsg.length % 8; // 8 chars = 16 bytes
            if (remainder !== 0) {
                paddedMsg += '\0'.repeat(8 - remainder);
            }

            // `chaveBoxDelphi()` no ponto de uso: buffer novo por chamada, nada
            // retido no service (`services/delphi/crypto/chave-box.ts`). Aqui a
            // chave vai em `aes-256-cbc` **com IV**, modo diferente do
            // `aes-256-ecb` do `TransactionService` — a chave é uma só, as
            // cifras continuam separadas de propósito.
            const cipher = crypto.createCipheriv('aes-256-cbc', chaveBoxDelphi(), iv);
            cipher.setAutoPadding(false);

            let encryptedBuffer = cipher.update(paddedMsg, 'utf16le');
            encryptedBuffer = Buffer.concat([encryptedBuffer, cipher.final()]);

            // O IV no começo do buffer criptografado!
            const payloadBuffer = Buffer.concat([iv, encryptedBuffer]);

            // converte o pacote completo para Base64
            const token = payloadBuffer.toString('base64');

            return token;
        } catch (error) {
            return null;
        }
    }

    private getFormattedDate(): string {
        const now = new Date();
        const pad = (n: number, width: number) => n.toString().padStart(width, '0');

        return (
            pad(now.getFullYear(), 4) +
            pad(now.getMonth() + 1, 2) +
            pad(now.getDate(), 2) +
            pad(now.getHours(), 2) +
            pad(now.getMinutes(), 2) +
            pad(now.getSeconds(), 2) +
            pad(now.getMilliseconds(), 3)
        );
    }

    async importModulockerCondo(uuidInstall: string): Promise<any[]> {
        try {            
            const installMcm = await this.mlInstallRepo.findOne({
                where: { id: uuidInstall }
            });

            if (!installMcm) {
                throw new AppError('Site inválido', 400);
            }

            const mcmRepo = this.dataSource.getRepository(Modulocker);
            const mcms = await mcmRepo.find({
                where: { idInstall: installMcm.idx }
            });

            if (!mcms || mcms.length === 0) {
                throw new AppError('Nenhum Modulocker encontrado para o condomínio', 404);
            }

            const parametroOpRepo = this.dataSource.getRepository(MlParametroOperacional);
            const mcmParameterRepo = this.dataSource.getRepository(MlMcmParameter);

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
            `, [mcm.idMcm]) as { nrOrder: number; tag: number; idParametro: number; numero: number }[];

                let moduloAtual = -1;
                let slotCounter = 0;

                const boxesFormatados = boxesQuery.map((b) => {
                    if (b.nrOrder !== moduloAtual) {
                        moduloAtual = b.nrOrder;
                        slotCounter = 0;
                    } else {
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

        } catch (error) {
            if (error instanceof AppError) {
                throw error;
            }

            const message = MssqlErrorTranslator.translate(error);
            throw new Error(message.message);
        }
    }

}