import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { MlMcm } from "src/common/models/delphi/MlMcm/MlMcm.entity";
import { ListAndCountService } from "src/components/list-and-count/list-and-count.service";
import { MssqlErrorTranslator } from "src/components/list-and-count/mssql-error-translators";
import { DataSource, EntityManager, In, Repository } from "typeorm";
import { MlEnderecoModel } from "src/common/models/delphi/MlEndereco/MlEndereco.entity";
import { MlCidadeModel } from "src/common/models/delphi/MlEndereco/MlCidade.entity";
import { MlInstall } from "src/common/models/delphi/Condo/condo.entity";
import { MlOwner } from "src/common/models/delphi/MlOwner/MlOwner.entity";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { MlOwnerMlTipoComplemento } from "src/common/models/delphi/MlOwnerMlTipoComplemento/MlOwnerMlTipoComplemento.entity";
import { MlModule } from "src/common/models/delphi/MlModule/MlModule.entity";
import { MlUnidadeLogica } from "src/common/models/delphi/MlUnidadeLogica/MlUnidadelogica.entity";
import { MlTemplateBoxDetail } from "src/common/models/delphi/MlTemplateBoxDetail/MlTemplateBoxDetail.entity";
import { MlGrupoUsuario } from "src/common/models/delphi/MlGrupoUsuario/MlGrupoUsuario.entity";
import { MlGrupoUsuarioBackOffice } from "src/common/models/delphi/MlGrupoUsuarioBackOffice/MlGrupoUsuarioBackOffice.entity";
import { MlUsuario } from "src/common/models/delphi/MlUsuario/MlUsuario.entity";
import { MlGrupoUsuario_MlUsuario } from "src/common/models/delphi/MlGrupoUsuario_MlUsuario/MlGrupoUsuario_MlUsuario.entity";
import { MlParame } from "src/common/models/delphi/MlParame/MlParame.entity";
import { MlUsuarioMlEndereco } from "src/common/models/delphi/MlUsuarioMlEndereco/MlUsuarioMlEndereco.entity";
import { MlComplemento } from "src/common/models/delphi/MlComplemento/MlComplemento.entity";
import { MlOwnerUnidadeLogica } from "src/common/models/delphi/MlOwnerUnidadeLogica/MlOwnerUnidadeLogica.entity";
import { MlTipoComplemento } from "src/common/models/delphi/MlTipoComplemento/MlTipoComplemento.entity";
import { MlUsuarioAdmAcesso } from "src/common/models/delphi/MlUsuarioAdmAcesso/MlUsuarioAdmAcesso.entity";
import { AppError } from "src/common/exceptions/appError";
import { UsuarioInsertDTO } from "src/common/controllers/user/types/usuario.dto";
import { UsuarioUpdateDTO } from "src/common/controllers/user/types/usuarioUpdate.dto";
import { ComplementoRetornoInterface, ModulockerRetornoInterface, UsuarioRetornoInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/user/usuario-retorno.interface";
import { ResidentCondosInterface, ResidentCreateReqInterface } from "src/components/ec010.types.modulocker.com.br/ews034/resident/resident-create-req.interface";
import { ResidentUnitValueInterface } from "src/components/ec010.types.modulocker.com.br/ews034/resident/resident.interface";
import { ResidentUpdateReqInterface } from "src/components/ec010.types.modulocker.com.br/ews034/resident/resident-update-req.interface";

@Injectable()
export class UserService extends ListAndCountService<MlUsuario> {

    protected entityClass: any;

    constructor(
        @InjectRepository(MlUsuario, DatabaseConnection.Legacy)
        private readonly mlUsuarioRepo: Repository<MlUsuario>,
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
        this.repository = mlUsuarioRepo;
        this.entityClass = MlUsuario;
        this.relations = [

        ]
    }

    /**
     * @brief Insere Usuario
     */
    async insertUserCondo(dto: UsuarioInsertDTO): Promise<UsuarioRetornoInterface> {

        if ((!dto.uuidUsuario) || (dto.uuidUsuario.trim() === '')) {
            throw new AppError(`uuidUsuario não informado`, 400);
        }

        /**
         * Usuario que ja existe vira update, em vez de um segundo `MLUSUARIO`.
         *
         * E a mesma pessoa: inserir de novo gerava linhas duplicadas em
         * producao. O uuid e a chave que o `updateUserCondo` tambem usa. Fica
         * fora da transacao do insert porque o update abre o proprio QueryRunner.
         * O cast cobre so o `complemento` do modulocker, opcional no insert e
         * obrigatorio no tipo do update, que ja trata a lista ausente.
         */
        const existente = await this.mlUsuarioRepo.findOne({
            select: { idUsuario: true },
            where: { uuidUsuario: dto.uuidUsuario },
        });

        if (existente) {
            return await this.updateUserCondo(dto as UsuarioUpdateDTO);
        }

        const queryRunner = this.dataSource.createQueryRunner();

        try {
            await queryRunner.connect();
            await queryRunner.startTransaction();

            const manager = queryRunner.manager;

            const usuario = new MlUsuario();
            usuario.uuidUsuario = dto.uuidUsuario;
            usuario.nmUsuario = dto.nmUsuario?.toUpperCase() ?? '';
            usuario.telefone = dto.telefone;
            /**
             * A chave de dados e a da conta, uma so para todas as linhas do
             * telefone. Sem ela, o `sync-user-update` desta linha levava
             * `guid` nulo ao ews034 e apagava a chave da conta: a senha das
             * encomendas da plataforma nova saia vazia no aparelho.
             */
            usuario.guid = dto.guid ?? usuario.guid;
            usuario.managementnodejs = dto?.managementnodejs ?? 1;
            usuario.flCadeirante = dto?.flCadeirante ?? 0;
            usuario.flReceiveInCommOnBoxes = dto?.flReceiveInCommonBoxes ?? 0;
            usuario.syncNodeJs = dto?.syncNodeJs ?? 0;

            const usuarioSalvo = await manager.save(usuario);

            const usuarioRetorno: UsuarioRetornoInterface = {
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
                        throw new AppError('O número de série (snMcm) é obrigatório.', 400);
                    }

                    const mcm = await manager.findOne(MlMcm, {
                        where: { snMcm: locker.snMcm },
                        relations: ['condo'],
                    });

                    if (!mcm) {
                        throw new AppError(`Modulocker inválido: ${locker.snMcm}`, 400);
                    }

                    const ownerTipoComplemento = await manager.find(MlOwnerMlTipoComplemento, {
                        where: { idOwner: mcm.condo.idOwner }
                    });

                    const idsOwnerTipoComplemento = ownerTipoComplemento?.map(owners => owners.idTipoComplemento);

                    const module = await manager.findOne(MlModule, {
                        where: { idMcm: mcm.idMcm }
                    });

                    if (!module) throw new AppError(`Módulo inválido ${mcm.idMcm}`, 400);

                    const unidadeLogica = await manager.findOne(MlUnidadeLogica, {
                        where: { idModule: module.idModule }
                    });

                    if (!unidadeLogica) throw new AppError(`Unidade Lógica inválido ${module.idModule}`, 400);

                    const grupo = await manager.findOne(MlGrupoUsuario, {
                        where: { idUnidadeLogica: unidadeLogica.idUnidadeLogica }
                    });

                    if (!grupo) throw new AppError(`Grupo Usuário inválido ${unidadeLogica.idUnidadeLogica}`, 400);

                    const grupousuario = new MlGrupoUsuario_MlUsuario();
                    grupousuario.idUsuario = usuarioSalvo.idUsuario;
                    grupousuario.idGrupoUsuario = grupo.idGrupoUsuario;
                    grupousuario.flUserAdm = locker?.flUserAdm ?? 0;
                    grupousuario.flManagementApp = locker?.flManagementApp ?? 0;
                    grupousuario.stUsuario = locker?.stUsuario ?? 0;

                    const grupoUsuarioSalvo = await manager.save(grupousuario);

                    /**
                     * O endereco sai do endereco de instalacao do modulocker,
                     * como no update. Antes a busca usava um `idEndereco`
                     * indefinido, que o TypeORM descarta do where, e copiava
                     * uma linha qualquer de `MLENDERECO`.
                     */
                    const idEndereco = await this.ensureUserAddress(manager, usuarioSalvo.idUsuario, mcm.idMcm);

                    const lockerRetorno: ModulockerRetornoInterface = {
                        ...locker,
                        stUsuario: grupoUsuarioSalvo.stUsuario,
                        flUserAdm: grupoUsuarioSalvo.flUserAdm,
                        flManagementApp: grupoUsuarioSalvo.flManagementApp,
                        complemento: []
                    };

                    if (dto.modulocker && dto.modulocker.length > 0) {

                        if (locker.complemento && locker.complemento.length > 0) {
                            // Extrai as descrições e valida se alguma veio em branco
                            const descricoes = locker.complemento
                                .map(c => c.dsComplemento)
                                .filter(ds => ds && ds.trim() !== '');

                            if (descricoes.length !== locker.complemento.length) {
                                throw new AppError(`Tipo de Complemento não informado`, 400);
                            }

                            // Busca todos os tipos de complemento de uma vez
                            const tiposEncontrados = await manager.find(MlTipoComplemento, {
                                where: { dsComplemento: In(descricoes) }
                            });

                            const complementosParaSalvar = [];
                            const dadosOriginaisComplemento = [];

                            // Monta os objetos em memória e faz as validações
                            for (const complemento of locker.complemento) {

                                const tipoComplemento = tiposEncontrados.find(t => t.dsComplemento?.toLowerCase() === complemento.dsComplemento?.toLowerCase());

                                if (!tipoComplemento) {
                                    throw new AppError(`Tipo de Complemento inválido: ${complemento.dsComplemento}`, 400);
                                }

                                if (!idsOwnerTipoComplemento.includes(tipoComplemento.idTipoComplemento)) {
                                    throw new AppError(`Complemento '${complemento.dsComplemento}' divergente do definido para o Condomínio.`, 400);
                                }

                                const complementoMcm = new MlComplemento();
                                complementoMcm.idTipoComplemento = new MlTipoComplemento();
                                complementoMcm.idTipoComplemento.idTipoComplemento = tipoComplemento.idTipoComplemento;
                                complementoMcm.vlComplemento = complemento.vlComplemento;
                                complementoMcm.idEndereco = new MlEnderecoModel();
                                complementoMcm.idEndereco.idEndereco = idEndereco;

                                // Armazena a entidade para salvar e guarda o DTO original para referência do retorno
                                complementosParaSalvar.push(complementoMcm);
                                dadosOriginaisComplemento.push(complemento);
                            }

                            // Insere todos os complementos no banco de uma só vez
                            const complementosSalvos = await manager.save(complementosParaSalvar);

                            // Preenche o lockerRetorno com os dados salvos e seus UUIDs gerados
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
                                const usuarioAdmAcesso = new MlUsuarioAdmAcesso();
                                usuarioAdmAcesso.idUsuario = usuarioSalvo.idUsuario;
                                usuarioAdmAcesso.idGrupoUsuario = grupo.idGrupoUsuario;
                                usuarioAdmAcesso.diaSemana = dia.toString();
                                usuarioAdmAcesso.inicio = '00:00';
                                usuarioAdmAcesso.fim = '23:59';

                                // Adiciona a instância preenchida na nossa lista
                                acessosParaSalvar.push(usuarioAdmAcesso);
                            }

                            // Insere tudo no banco com um único comando (Bulk Insert)
                            await manager.save(acessosParaSalvar);
                        }

                        usuarioRetorno.modulocker.push(lockerRetorno);
                    }
                }
            } else {
                throw new AppError('O modulocker não foi informado', 400);
            }

            await queryRunner.commitTransaction();

            return usuarioRetorno;

        } catch (error) {

            if (queryRunner.isTransactionActive) {
                try {
                    await queryRunner.rollbackTransaction();
                } catch (rollbackError) {
                    // o erro original prevalece; a falha do rollback so vai para o log
                    Logger.error(`insertUserCondo: rollback falhou -> ${rollbackError?.message}`);
                }
            }

            if (error instanceof AppError) {
                throw error;
            }

            const message = MssqlErrorTranslator.translate(error);
            throw new (Error as any)(message.message, { cause: error });

        } finally {
            await queryRunner.release();
        }
    }

    /**
     * @brief Atualiza Usuario
     */
    /**
     * O endereco do morador **naquele modulocker**, criado quando ainda nao ha.
     *
     * No legado o endereco e por (usuario, modulocker) — `MLUSUARIO_MLENDERECO`
     * casa `IDUSUARIO` e `IDMCM` —, e e nele que os complementos ficam
     * pendurados. Quem ja existe no legado e ganha um condominio novo chega sem
     * essa linha, e sem ela nao ha onde gravar torre e apartamento.
     *
     * O conteudo sai do endereco de instalacao daquele modulocker, que e de
     * onde o Delphi o copia no cadastro pelo app.
     */
    private async ensureUserAddress(manager: EntityManager, idUsuario: number, idMcm: number): Promise<number> {

        const existente = await manager.findOne(MlUsuarioMlEndereco, {
            where: { idUsuario, idMcm },
        });

        if (existente) return existente.idEndereco;

        const rows = await manager.query(`
            SELECT TOP 1 E.LOGRADOURO, E.NUMERO, E.COMPLEMENTO, E.BAIRRO, E.CEP, E.IDCIDADE
            FROM MLUSUARIO U WITH(NOLOCK)
                JOIN MLUSUARIO_MLENDERECO UE WITH(NOLOCK) ON ( UE.IDUSUARIO = U.IDUSUARIO )
                JOIN MLENDERECO E WITH(NOLOCK) ON ( E.IDENDERECO = UE.IDENDERECO )
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK) ON ( GU.IDUSUARIO = U.IDUSUARIO )
            WHERE UE.IDMCM = @0 AND GU.FLUSERADM = 1 AND ISNULL(U.STUSUARIO, 0) <> 2
        `, [idMcm]);

        if (!rows?.length)
            throw new AppError(`Modulocker ${idMcm} sem endereco de instalacao para copiar`, 400);

        const modelo = rows[0];

        const endereco = new MlEnderecoModel();
        endereco.logradouro = modelo.LOGRADOURO?.toUpperCase() ?? '';
        endereco.numero = modelo.NUMERO;
        endereco.complemento = modelo.COMPLEMENTO?.toUpperCase() ?? '';
        endereco.bairro = modelo.BAIRRO?.toUpperCase() ?? '';
        endereco.cep = modelo.CEP;
        endereco.cidade = new MlCidadeModel();
        endereco.cidade.idCidade = modelo.IDCIDADE;

        const salvo = await manager.save(endereco);

        const vinculo = new MlUsuarioMlEndereco();
        vinculo.idEndereco = salvo.idEndereco;
        vinculo.idMcm = idMcm;
        vinculo.idUsuario = idUsuario;

        await manager.save(vinculo);

        return salvo.idEndereco;
    }

    async updateUserCondo(dto: UsuarioUpdateDTO): Promise<UsuarioRetornoInterface> {

        const queryRunner = this.dataSource.createQueryRunner();

        try {
            await queryRunner.connect();
            await queryRunner.startTransaction();

            const manager = queryRunner.manager;

            let usuario = await manager.findOne(MlUsuario, {
                where: { uuidUsuario: dto.uuidUsuario }
            });

            if (!usuario) {
                throw new AppError(`Usuário ${dto.uuidUsuario} não encontrado`, 404);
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

            const usuarioRetorno: UsuarioRetornoInterface = {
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
                modulocker: [] // Inicializa vazio
            };

            if (dto.modulocker && dto.modulocker.length > 0) {
                for (const locker of dto.modulocker) {

                    if (!locker.snMcm || locker.snMcm.trim() === '') {
                        throw new AppError('O número de série (snMcm) é obrigatório.', 400);
                    }

                    const mcm = await manager.findOne(MlMcm, {
                        where: { snMcm: locker.snMcm }
                    });

                    if (!mcm) throw new AppError(`Modulocker inválido: ${locker.snMcm}`, 400);

                    const module = await manager.findOne(MlModule, { where: { idMcm: mcm.idMcm } });
                    const unidadeLogica = await manager.findOne(MlUnidadeLogica, { where: { idModule: module.idModule } });
                    const grupo = await manager.findOne(MlGrupoUsuario, { where: { idUnidadeLogica: unidadeLogica.idUnidadeLogica } });

                    let grupousuario = await manager.findOne(MlGrupoUsuario_MlUsuario, {
                        where: {
                            idUsuario: usuarioSalvo.idUsuario,
                            idGrupoUsuario: grupo.idGrupoUsuario,
                        }

                    });

                    /**
                     * Modulocker que o morador ainda nao tinha entra
                     * agora, em vez de quebrar.
                     *
                     * Quem ja existe no legado e ganha um condominio na
                     * plataforma nova chega por aqui, e nao pelo insert:
                     * antes o vinculo ausente virava acesso a propriedade
                     * de `null`, e a fila do sincronismo travava em
                     * retentativa infinita. As flags entram como no
                     * insert — zero e o padrao.
                     */
                    if (!grupousuario) {
                        grupousuario = new MlGrupoUsuario_MlUsuario();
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

                    /**
                     * A janela de acesso do sindico naquele grupo, como no
                     * `TUserAdd.New` do Delphi: quem chega como administrador
                     * ganha os sete dias, das 00:00 as 23:59, se ainda nao
                     * tiver nenhuma; quem deixa de ser perde as janelas. Janela
                     * que ja existe nao e sobrescrita, e sem `flUserAdm` no
                     * pedido nada muda.
                     *
                     * E o caso do insert que virou update: sem isto, o morador
                     * que ja existia ficava sem acesso ao modulocker novo.
                     */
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
                    } else if (locker?.flUserAdm === 0) {
                        await manager.query(`
                            DELETE FROM MLUSUARIOADMACESSO
                            WHERE IDUSUARIO = @0 AND IDGRUPOUSUARIO = @1
                        `, [usuarioSalvo.idUsuario, grupo.idGrupoUsuario]);
                    }

                    const complementosRetorno: ComplementoRetornoInterface[] = [];

                    if (locker.complemento && locker.complemento.length > 0) {

                        /**
                         * O endereco do morador naquele modulocker. Ja
                         * existindo, e o mesmo de sempre; faltando, e
                         * criado agora — e o caso do condominio que
                         * acabou de entrar para esta pessoa.
                         */
                        const idEnderecoDoMcm = await this.ensureUserAddress(
                            manager, usuarioSalvo.idUsuario, mcm.idMcm,
                        );

                        for (const complemento of locker.complemento) {

                            if (!complemento.dsComplemento || complemento.dsComplemento.trim() === '') {
                                throw new AppError(`Complemento (dsComplemento) não informado`, 400);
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

                            const tipoComplemento = await manager.findOne(MlTipoComplemento, {
                                where: { dsComplemento: complemento.dsComplemento }
                            });

                            if (!tipoComplemento) {
                                throw new AppError(`Tipo de Complemento inválido: ${complemento.dsComplemento}`, 400);
                            }

                            /**
                             * Complemento que ainda nao existe naquele
                             * endereco entra agora, em vez de recusar a
                             * gravacao inteira: e o que acontece com o
                             * modulocker que acabou de ser vinculado.
                             */
                            let vinculoComplemento = complementosDb?.length
                                ? await manager.findOne(MlComplemento, {
                                    where: { idComplemento: complementosDb[0].IDCOMPLEMENTO },
                                    relations: ['idTipoComplemento'],
                                })
                                : undefined;

                            if (!vinculoComplemento) {
                                vinculoComplemento = new MlComplemento();
                                vinculoComplemento.idTipoComplemento = new MlTipoComplemento();
                                vinculoComplemento.idEndereco = new MlEnderecoModel();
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
                    } else {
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

        } catch (error) {

            if (queryRunner.isTransactionActive) {
                try {
                    await queryRunner.rollbackTransaction();
                } catch (rollbackError) {
                    // o erro original prevalece; a falha do rollback so vai para o log
                    Logger.error(`updateUserCondo: rollback falhou -> ${rollbackError?.message}`);
                }
            }

            if (error instanceof AppError) throw error;
            const message = MssqlErrorTranslator.translate(error);
            throw new (Error as any)(message.message, { cause: error });

        } finally {
            await queryRunner.release();
        }
    }

    // Assinatura para Create
    findByUuidUsuario(uuidUsuario: string): Promise<ResidentCreateReqInterface>;

    // Assinatura para Update 
    findByUuidUsuario(uuidUsuario: string, asUpdate: true): Promise<ResidentUpdateReqInterface>;

    async findByUuidUsuario(
        uuidUsuario: string,
        isUpdate: boolean = false
    ): Promise<(ResidentCreateReqInterface | ResidentUpdateReqInterface)> {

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
            Logger.debug(`Usuário não está com o cadastro completo -> uuidUsuario: ${uuidUsuario}`);
            return null;
        }

        // Extrair todos os IDs de endereço para buscar complementos de uma vez
        //const allAddressIds = rows.map((r: any) => r.idEndereco);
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

        // Agrupa os condomínios
        const condosMap = new Map<string, ResidentCondosInterface>();

        for (const row of rows) {
            if (!condosMap.has(row.condoId)) {
                condosMap.set(row.condoId, {
                    condoId: row.condoId, 
                    units: [],                    
                    status: row.status
                });
            }

            // Pega os complementos para este endereço específico
            const unitsForThisAddress = allComplements
                .filter((c: any) => c.idEndereco === row.idEndereco)
                .map((c: any) => ({ kindId: c.kindId, value: c.value }));

            condosMap.get(row.condoId)!.units.push(...unitsForThisAddress);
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
            // Apenas aqueles que possuem 1 ou mais units
            condos: Array.from(condosMap.values()).filter(condo => condo.units.length > 0)
        };

        if (isUpdate) {
            return baseObject as ResidentUpdateReqInterface;
        }

        return baseObject as ResidentCreateReqInterface;

    }

    /**
     * @brief Importar Usuarios
     */
    async importUser(uuidInstall: string): Promise<any> {
        Logger.debug(`Import User Payload -> uuidInstall: ${uuidInstall}`);
        try {            
            if (uuidInstall === undefined || uuidInstall === null) throw new AppError('Modulocker inválido', 400)

            await this.dataSource.query(
                `EXEC dbo.sp_ImportarUsuarioModulocker @uuidInstall = @0`,
                [uuidInstall]
            );

            Logger.debug(`Import user uuidInstall: ${uuidInstall} concluído com sucesso`);

        } catch (error) {

            Logger.error(`Import user uuidInstall: ${uuidInstall} falhou.`);

            if (error instanceof Error) {
                Logger.error(`Motivo: ${error.message}`);
                Logger.error(`Stack: ${error.stack}`);
            } else {
                Logger.error(`Erro desconhecido: ${error}`);
            }

            if (error instanceof AppError) {
                throw error;
            }

            const message = MssqlErrorTranslator.translate(error);
            throw new Error(message.message || 'Erro interno ao importar usuário');
        }
    }

}