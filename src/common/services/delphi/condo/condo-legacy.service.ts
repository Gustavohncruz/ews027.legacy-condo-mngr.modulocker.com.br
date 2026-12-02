import { Injectable } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { CondoInsertDTO, CondoUpdateDTO } from "src/common/controllers/condo/types/condo-update.dto";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { MlInstall } from "src/common/models/delphi/Condo/condo.entity";
import { CondoLegacyUpdateInterface } from "src/common/models/delphi/Condo/condo.interface";
import { MlCidadeModel } from "src/common/models/delphi/MlEndereco/MlCidade.entity";
import { MlEnderecoModel } from "src/common/models/delphi/MlEndereco/MlEndereco.entity";
import { MlOwner } from "src/common/models/delphi/MlOwner/MlOwner.entity";
import { MlOwnerMlTipoComplemento } from "src/common/models/delphi/MlOwnerMlTipoComplemento/MlOwnerMlTipoComplemento.entity";
import { ListAndCountService } from "src/components/list-and-count/list-and-count.service";
import { MssqlErrorTranslator } from "src/components/list-and-count/mssql-error-translators";
import { DataSource, EntityManager, In, Repository } from "typeorm";
import { MlIntegrador } from "src/common/models/delphi/MlIntegrador/MlIntegrador.entity";
import { MlTipoComplemento } from "src/common/models/delphi/MlTipoComplemento/MlTipoComplemento.entity";
import { AppError } from "src/common/exceptions/appError";
import { MlMcm } from "src/common/models/delphi/MlMcm/MlMcm.entity";
import { Modulocker } from "src/common/models/delphi/MlMcm/Modulocker.entity";
import { MlMcmMlTipoComplemento } from "src/common/models/delphi/MlMcmMlTipoComplemento/MlMcmMlTipoComplemento.entity";
import { MlUfModel } from "src/common/models/delphi/MlEndereco/MlUf.entity";
import * as moment from 'moment-timezone';

/**
 * O `RemoveAcento` do MCMManut (`util.pas`): conversao para a pagina de codigo
 * US-ASCII do Windows, que troca a letra acentuada pela base e o que nao tem
 * equivalente por `?`.
 */
export function removeAcento(texto: string): string {
    return texto
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^\x00-\x7f]/g, '?');
}

/**
 * O `PegarInicias` do MCMManut (`util.pas`): o primeiro caractere e todo
 * caractere que vem logo depois de um branco (`Trim` vazio, codigo ate 32),
 * seja letra, digito ou pontuacao.
 */
function pegarIniciais(valor: string): string {
    let iniciais = '';

    for (let i = 0; i < valor.length; i++) {
        if (i === 0 || valor.charCodeAt(i - 1) <= 32) iniciais += valor[i];
    }

    return iniciais;
}

/**
 * O IDSITE que o MCMManut gera ao cadastrar o condominio
 * (`ufrmModulocker.pas`, `edtRazaoSocialExit`): as iniciais do `DSINSTALL` —
 * a razao social em maiusculas e sem acento — e a data `YYMMDD` de Brasilia.
 */
export function idSiteDoDelphi(razaoSocial: string, agora: Date = new Date()): string {
    const dsInstall = removeAcento(razaoSocial.toUpperCase());

    return `${pegarIniciais(dsInstall)}-${moment(agora).tz('America/Sao_Paulo').format('YYMMDD')}`;
}

@Injectable()
export class CondoLegacyService extends ListAndCountService<MlInstall> {

    protected entityClass: any;

    constructor(
        @InjectRepository(MlInstall, DatabaseConnection.Legacy)
        private readonly mlInstallRepo: Repository<MlInstall>,
        @InjectDataSource(DatabaseConnection.Legacy)
        private dataSource: DataSource
    ) {
        super();
        this.repository = mlInstallRepo;
        this.entityClass = MlInstall;
    }

    /**
     * O Delphi nao confere colisao: dois condominios de mesmas iniciais no mesmo
     * dia ficariam com o mesmo IDSITE. Aqui o repetido ganha `-2`, `-3`...
     */
    private async idSiteLivre(manager: EntityManager, idSite: string): Promise<string> {
        let candidato = idSite;

        for (let sufixo = 2; await manager.count(MlInstall, { where: { site: candidato } }) > 0; sufixo++) {
            candidato = `${idSite}-${sufixo}`;
        }

        return candidato;
    }

    async insertCondoInfo(dto: CondoInsertDTO): Promise<any> {

        const installExists = await this.mlInstallRepo.findOne({
            where: {
                id: dto.uuidInstall,
            }
        });

        if (installExists) {
            return this.updateCondo(dto as any);
        }

        return await this.dataSource.transaction(async (manager) => {
            try {

                if (dto.endereco?.cidade?.dsCidade.trim() === '') {
                    throw new AppError('Cidade não informada', 400);
                }

                if (dto.endereco?.cidade?.uf.dsUf.trim() === '') {
                    throw new AppError('UF não informado', 400);
                }

                const dsCidadeNorm = dto.endereco.cidade.dsCidade
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .toUpperCase();

                const dsUfNorm = dto.endereco.cidade.uf.dsUf.toUpperCase();

                let cidade = await manager.findOne(MlCidadeModel, {
                    where: { dsCidade: dsCidadeNorm }
                });

                if (!cidade) {
                    let uf = await manager.findOne(MlUfModel, {
                        where: { dsUf: dsUfNorm }
                    });

                    if (!uf) {
                        uf = new MlUfModel();
                        uf.dsUf = dsUfNorm;
                        uf = await manager.save(uf);
                    }

                    cidade = new MlCidadeModel();
                    cidade.idFusoHorario = 1;
                    cidade.dsCidade = dsCidadeNorm;
                    cidade.uf = uf;
                    cidade.codCidade = dto.endereco.cidade.codCidade;
                    cidade = await manager.save(cidade);
                }

                const endereco = new MlEnderecoModel();
                endereco.logradouro = dto.endereco?.logradouro?.toUpperCase() ?? '';
                endereco.numero = dto.endereco.numero;
                endereco.complemento = dto.endereco?.complemento?.toUpperCase() ?? '';
                endereco.bairro = dto.endereco?.bairro?.toUpperCase() ?? '';
                endereco.cep = dto.endereco.cep;

                endereco.cidade = new MlCidadeModel();

                endereco.cidade = cidade;

                const enderecoOwner = await manager.save(endereco);

                const owner = new MlOwner();
                owner.cnpj = dto.cnpj;
                owner.razaoSocial = dto.razaosocial?.toUpperCase() ?? '';
                owner.idEndereco = enderecoOwner.idEndereco;

                const ownerSalvo = await manager.save(owner);

                let siteValue = dto?.idSite;

                if (!siteValue || String(siteValue).trim() === '') {
                    siteValue = await this.idSiteLivre(manager, idSiteDoDelphi(dto.razaosocial ?? ''));
                }

                const install = new MlInstall();
                install.id = dto.uuidInstall;
                install.site = siteValue;
                install.description = dto.razaosocial?.toUpperCase() ?? '';
                install.idOwner = ownerSalvo.idOwner;

                if (dto.nmIntegrador) {

                    const integrador = await manager.findOne(MlIntegrador, {
                        where: {
                            nmIntegrador: dto.nmIntegrador,
                        }
                    });

                    if (!integrador) {
                        throw new AppError('Integrador não encontrado', 400);
                    }

                    install.idIntegrador = integrador.idIntegrador;
                }

                const installSalva = await manager.save(install);

                const complementosSalvos = [];

                for (const tipo of dto.tipoComplemento) {
                    let cadTipoComplemento = await manager.findOne(MlTipoComplemento, {
                        where: {
                            dsComplemento: tipo.dsComplemento,
                        }
                    });

                    if (cadTipoComplemento === undefined || cadTipoComplemento === null) {
                        cadTipoComplemento = new MlTipoComplemento();
                        cadTipoComplemento.dsComplemento = tipo.dsComplemento;

                        cadTipoComplemento = await manager.save(MlTipoComplemento, cadTipoComplemento);
                    }

                    let tipoComplemento = new MlOwnerMlTipoComplemento();

                    tipoComplemento.idTipoComplemento = cadTipoComplemento.idTipoComplemento;
                    tipoComplemento.ordem = tipo.ordem+1;
                    tipoComplemento.idOwner = ownerSalvo.idOwner;
                    tipoComplemento.uuidTipoComplemento = tipo.uuidTipoComplemento

                    tipoComplemento = await manager.save(tipoComplemento);

                    complementosSalvos.push(tipoComplemento);
                }

                return {
                    ...dto,
                    uuidInstall: installSalva.id,
                    idSite: siteValue,
                    razaosocial: ownerSalvo.razaoSocial,
                    endereco: {
                        ...enderecoOwner,
                        //idEndereco: enderecoOwner.idEndereco,
                        cidade: {
                            ...enderecoOwner.cidade,
                            //idCidade: cidade.idCidade
                        }
                    },
                    tipoComplemento: complementosSalvos
                };

            } catch (error) {

                if (error instanceof AppError) {
                    throw error;
                }

                const message = MssqlErrorTranslator.translate(error);
                throw new Error(message.message);
            }
        });
    }

    async updateCondoInfo(data: CondoLegacyUpdateInterface): Promise<MlInstall> {

        let condo = await this.mlInstallRepo.findOne({
            where: {
                id: data.id
            }
        })

        if (condo === undefined || condo === null) throw new Error('O condomínio informado é inválido');

        try {

            if (data?.description) condo.description = data.description;

            return await this.mlInstallRepo.save(condo, { reload: true });

        } catch (error) {

            const message = MssqlErrorTranslator.translate(error);
            throw new Error(message.message);
        }
    }

    async updateCondo(dto: CondoUpdateDTO): Promise<any> {

        return await this.dataSource.transaction(async (manager) => {
            try {

                const install = await manager.findOne(MlInstall, {
                    where: { id: dto.uuidInstall }
                });

                if (!install) {
                    throw new AppError(`Condomínio ${dto.uuidInstall} não encontrado`, 404);
                }

                install.id = dto.uuidInstall ?? install.id;
                install.site = dto.idSite ?? install.site;
                install.description = dto.razaosocial?.toUpperCase() ?? install.description;

                if (dto.nmIntegrador) {

                    const integrador = await manager.findOne(MlIntegrador, {
                        where: {
                            nmIntegrador: dto.nmIntegrador,
                        }
                    });

                    if (!integrador) {
                        throw new AppError('Integrador não encontrado', 400);
                    }

                    install.idIntegrador = integrador.idIntegrador;
                }

                const installSalva = await manager.save(install);

                const owner = await manager.findOne(MlOwner, {
                    where: { idOwner: install.idOwner }
                });

                owner.cnpj = dto.cnpj ?? owner.cnpj;
                owner.razaoSocial = dto.razaosocial?.toUpperCase() ?? owner.razaoSocial;

                const ownerSalvo = await manager.save(owner);

                const endereco = await manager.findOne(MlEnderecoModel, {
                    where: {
                        idEndereco: owner.idEndereco,
                    },
                    relations: ['cidade'],
                });

                let enderecoOwner = null;

                if (endereco) {
                    endereco.logradouro = dto.endereco?.logradouro?.toUpperCase() ?? endereco.logradouro;
                    endereco.numero = dto.endereco?.numero ?? endereco.numero;
                    endereco.complemento = dto.endereco?.complemento?.toUpperCase() ?? endereco.complemento;
                    endereco.bairro = dto.endereco?.bairro?.toUpperCase() ?? endereco.bairro;
                    endereco.cep = dto.endereco?.cep ?? endereco.cep;

                    if (dto.endereco?.cidade) {
                        if (dto.endereco.cidade.dsCidade && dto.endereco.cidade.dsCidade.trim() !== '') {

                            const dsCidadeNorm = dto.endereco.cidade.dsCidade
                                .normalize('NFD')
                                .replace(/[\u0300-\u036f]/g, '')
                                .toUpperCase();

                            const dsUfNorm = dto.endereco.cidade.uf?.dsUf?.toUpperCase();

                            let cidade = await manager.findOne(MlCidadeModel, {
                                where: { dsCidade: dsCidadeNorm }
                            });

                            if (!cidade) {
                                let uf = null;

                                if (dsUfNorm && dsUfNorm.trim() !== '') {
                                    uf = await manager.findOne(MlUfModel, {
                                        where: { dsUf: dsUfNorm }
                                    });

                                    if (!uf) {
                                        uf = new MlUfModel();
                                        uf.dsUf = dsUfNorm;
                                        uf = await manager.save(uf);
                                    }
                                }

                                cidade = new MlCidadeModel();
                                cidade.dsCidade = dsCidadeNorm;
                                if (uf) {
                                    cidade.uf = uf;
                                }
                                cidade = await manager.save(cidade);
                            }

                            endereco.cidade = cidade;
                        }
                    }

                    enderecoOwner = await manager.save(endereco);
                }

                const mcm = await manager.find(Modulocker, {
                    where: { idInstall: install.idx }
                });

                const idsMcm = mcm?.map(mcms => mcms.idMcm);

                const complementosSalvos = [];

                if (dto.tipoComplemento) {

                    // Deleta os antigos
                    await manager.delete(MlOwnerMlTipoComplemento,
                        { idOwner: install.idOwner }
                    );

                    if (mcm.length > 0) {
                        await manager.delete(MlMcmMlTipoComplemento, {
                            idMcm: In(idsMcm)
                        });
                    }

                    for (const tipo of dto.tipoComplemento) {
                        if (!tipo.dsComplemento) {
                            throw new AppError(`Descrição do complemento não foi informado`, 404);
                        }

                        let cadTipoComplemento = await manager.findOne(MlTipoComplemento, {
                            where: {
                                dsComplemento: tipo.dsComplemento,
                            }
                        });

                        if (cadTipoComplemento === undefined || cadTipoComplemento === null) {
                            cadTipoComplemento = new MlTipoComplemento();
                            cadTipoComplemento.dsComplemento = tipo.dsComplemento;

                            cadTipoComplemento = await manager.save(MlTipoComplemento, cadTipoComplemento);
                        }

                        const tipoComplementoOwner = new MlOwnerMlTipoComplemento();

                        tipoComplementoOwner.idTipoComplemento = cadTipoComplemento.idTipoComplemento;
                        tipoComplementoOwner.ordem = tipo.ordem+1;
                        tipoComplementoOwner.idOwner = ownerSalvo.idOwner;

                        await manager.save(tipoComplementoOwner);

                        if (mcm.length > 0) {
                            for (const item of mcm) {
                                const tipoComplementoMcm = new MlMcmMlTipoComplemento();

                                tipoComplementoMcm.idMcm = item.idMcm;
                                tipoComplementoMcm.idTipoComplemento = cadTipoComplemento.idTipoComplemento;
                                tipoComplementoMcm.ordem = tipo.ordem+1;
                                await manager.save(tipoComplementoMcm);
                            }
                        }

                        complementosSalvos.push({
                            ...tipo,
                            uuidTipoComplemento: tipoComplementoOwner.uuidTipoComplemento,
                        });
                    }
                }

                if (mcm.length > 0 && enderecoOwner) {
                    for (const item of mcm) {
                        const enderecoMcm = await manager.findOne(MlEnderecoModel, {
                            where: {
                                idEndereco: item.idEndereco,
                            }
                        });

                        if (enderecoMcm) {
                            enderecoMcm.logradouro = enderecoOwner.logradouro?.toUpperCase();
                            enderecoMcm.numero = enderecoOwner.numero;
                            enderecoMcm.complemento = enderecoOwner.complemento?.toUpperCase();
                            enderecoMcm.bairro = enderecoOwner.bairro?.toUpperCase();
                            enderecoMcm.cep = enderecoOwner.cep;

                            if (enderecoOwner.cidade) {
                                const cidade = await manager.findOne(MlCidadeModel, {
                                    where: {
                                        idCidade: enderecoOwner.cidade.idCidade
                                    }
                                });
                                enderecoMcm.cidade = cidade;
                            }

                            await manager.save(enderecoMcm);
                        }
                    }
                }

                return {
                    ...dto,
                    uuidInstall: installSalva.id,
                    razaosocial: ownerSalvo.razaoSocial,
                    ...(dto.endereco && {
                        endereco: {
                            ...dto.endereco,
                            ...(dto.endereco.cidade && {
                                cidade: {
                                    ...dto.endereco.cidade
                                }
                            })
                        }
                    }),
                    tipoComplemento: complementosSalvos
                };

            } catch (error) {

                if (error instanceof AppError) {
                    throw error;
                }

                const message = MssqlErrorTranslator.translate(error);
                throw new Error(message.message);
            }
        });
    }

    /**
     * @brief Deleta o Condomínio
     * @param uuidInstall 
     * @returns 
     */

    async deleteCondo(uuidInstall: string): Promise<any> {

        try {
            await this.dataSource.query(
                `EXEC dbo.sp_DeletarCondominio @uuidInstall = @0`,
                [uuidInstall]
            );

        } catch (error) {

            if (error instanceof AppError) {
                throw error;
            }

            const message = MssqlErrorTranslator.translate(error);
            throw new Error(message.message);
        }

    }

    /**
     * @brief Importa o Condomínio
     * @param uuidInstall 
     * @returns 
     */

    async importCondo(uuidInstall: string): Promise<any> {
        try {            
            const install = await this.mlInstallRepo.findOne({
                where: { id: uuidInstall }
            });

            if (!install) {
                throw new AppError('Condomínio não encontrado', 404);
            }
            
            const ownerRepo = this.dataSource.getRepository(MlOwner);
            const owner = await ownerRepo.findOne({
                where: { idOwner: install.idOwner }
            });

            if (!owner) {
                throw new AppError('Dados do proprietário não encontrados', 404);
            }
            
            const enderecoRepo = this.dataSource.getRepository(MlEnderecoModel);
            const endereco = await enderecoRepo.findOne({
                where: { idEndereco: owner.idEndereco },
                relations: ['cidade', 'cidade.uf'] // Traz as entidades aninhadas
            });

            // Busca o Integrador (se existir)
            let nmIntegrador = undefined;
            if (install.idIntegrador) {
                const integradorRepo = this.dataSource.getRepository(MlIntegrador);
                const integrador = await integradorRepo.findOne({
                    where: { idIntegrador: install.idIntegrador }
                });
                
                if (integrador) {
                    nmIntegrador = integrador.nmIntegrador;
                }
            }

            // Busca os Tipos de Complemento associados
            const complementosRepo = this.dataSource.getRepository(MlOwnerMlTipoComplemento);
            const cadComplementosRepo = this.dataSource.getRepository(MlTipoComplemento);
            
            const ownerComplementos = await complementosRepo.find({
                where: { idOwner: owner.idOwner }
            });
            
            const complementosFormatados = await Promise.all(
                ownerComplementos.map(async (comp) => {
                    const cadTipo = await cadComplementosRepo.findOne({
                        where: { idTipoComplemento: comp.idTipoComplemento }
                    });

                    return {
                        ...comp,
                        ordem: comp.ordem,
                        dsComplemento: cadTipo ? cadTipo.dsComplemento : ''
                    };
                })
            );
            
            return {
                uuidInstall: install.id,
                cnpj: owner.cnpj,
                razaosocial: owner.razaoSocial,
                nmIntegrador: nmIntegrador,
                idSite: install.site,
                endereco: {
                    ...endereco,
                    cidade: {
                        ...endereco?.cidade,
                        uf: {
                            ...endereco?.cidade?.uf
                        }
                    }
                },
                tipoComplemento: complementosFormatados
            };

        } catch (error) {
            if (error instanceof AppError) {
                throw error;
            }

            const message = MssqlErrorTranslator.translate(error);
            throw new Error(message.message);
        }
    }
}