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
exports.CondoLegacyService = void 0;
exports.removeAcento = removeAcento;
exports.idSiteDoDelphi = idSiteDoDelphi;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const condo_entity_1 = require("../../../models/delphi/Condo/condo.entity");
const MlCidade_entity_1 = require("../../../models/delphi/MlEndereco/MlCidade.entity");
const MlEndereco_entity_1 = require("../../../models/delphi/MlEndereco/MlEndereco.entity");
const MlOwner_entity_1 = require("../../../models/delphi/MlOwner/MlOwner.entity");
const MlOwnerMlTipoComplemento_entity_1 = require("../../../models/delphi/MlOwnerMlTipoComplemento/MlOwnerMlTipoComplemento.entity");
const list_and_count_service_1 = require("../../../../components/list-and-count/list-and-count.service");
const mssql_error_translators_1 = require("../../../../components/list-and-count/mssql-error-translators");
const typeorm_2 = require("typeorm");
const MlIntegrador_entity_1 = require("../../../models/delphi/MlIntegrador/MlIntegrador.entity");
const MlTipoComplemento_entity_1 = require("../../../models/delphi/MlTipoComplemento/MlTipoComplemento.entity");
const appError_1 = require("../../../exceptions/appError");
const Modulocker_entity_1 = require("../../../models/delphi/MlMcm/Modulocker.entity");
const MlMcmMlTipoComplemento_entity_1 = require("../../../models/delphi/MlMcmMlTipoComplemento/MlMcmMlTipoComplemento.entity");
const MlUf_entity_1 = require("../../../models/delphi/MlEndereco/MlUf.entity");
const moment = require("moment-timezone");
function removeAcento(texto) {
    return texto
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^\x00-\x7f]/g, '?');
}
function pegarIniciais(valor) {
    let iniciais = '';
    for (let i = 0; i < valor.length; i++) {
        if (i === 0 || valor.charCodeAt(i - 1) <= 32)
            iniciais += valor[i];
    }
    return iniciais;
}
function idSiteDoDelphi(razaoSocial, agora = new Date()) {
    const dsInstall = removeAcento(razaoSocial.toUpperCase());
    return `${pegarIniciais(dsInstall)}-${moment(agora).tz('America/Sao_Paulo').format('YYMMDD')}`;
}
let CondoLegacyService = class CondoLegacyService extends list_and_count_service_1.ListAndCountService {
    constructor(mlInstallRepo, dataSource) {
        super();
        this.mlInstallRepo = mlInstallRepo;
        this.dataSource = dataSource;
        this.repository = mlInstallRepo;
        this.entityClass = condo_entity_1.MlInstall;
    }
    async idSiteLivre(manager, idSite) {
        let candidato = idSite;
        for (let sufixo = 2; await manager.count(condo_entity_1.MlInstall, { where: { site: candidato } }) > 0; sufixo++) {
            candidato = `${idSite}-${sufixo}`;
        }
        return candidato;
    }
    async insertCondoInfo(dto) {
        const installExists = await this.mlInstallRepo.findOne({
            where: {
                id: dto.uuidInstall,
            }
        });
        if (installExists) {
            return this.updateCondo(dto);
        }
        return await this.dataSource.transaction(async (manager) => {
            try {
                if (dto.endereco?.cidade?.dsCidade.trim() === '') {
                    throw new appError_1.AppError('Cidade não informada', 400);
                }
                if (dto.endereco?.cidade?.uf.dsUf.trim() === '') {
                    throw new appError_1.AppError('UF não informado', 400);
                }
                const dsCidadeNorm = dto.endereco.cidade.dsCidade
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .toUpperCase();
                const dsUfNorm = dto.endereco.cidade.uf.dsUf.toUpperCase();
                let cidade = await manager.findOne(MlCidade_entity_1.MlCidadeModel, {
                    where: { dsCidade: dsCidadeNorm }
                });
                if (!cidade) {
                    let uf = await manager.findOne(MlUf_entity_1.MlUfModel, {
                        where: { dsUf: dsUfNorm }
                    });
                    if (!uf) {
                        uf = new MlUf_entity_1.MlUfModel();
                        uf.dsUf = dsUfNorm;
                        uf = await manager.save(uf);
                    }
                    cidade = new MlCidade_entity_1.MlCidadeModel();
                    cidade.idFusoHorario = 1;
                    cidade.dsCidade = dsCidadeNorm;
                    cidade.uf = uf;
                    cidade.codCidade = dto.endereco.cidade.codCidade;
                    cidade = await manager.save(cidade);
                }
                const endereco = new MlEndereco_entity_1.MlEnderecoModel();
                endereco.logradouro = dto.endereco?.logradouro?.toUpperCase() ?? '';
                endereco.numero = dto.endereco.numero;
                endereco.complemento = dto.endereco?.complemento?.toUpperCase() ?? '';
                endereco.bairro = dto.endereco?.bairro?.toUpperCase() ?? '';
                endereco.cep = dto.endereco.cep;
                endereco.cidade = new MlCidade_entity_1.MlCidadeModel();
                endereco.cidade = cidade;
                const enderecoOwner = await manager.save(endereco);
                const owner = new MlOwner_entity_1.MlOwner();
                owner.cnpj = dto.cnpj;
                owner.razaoSocial = dto.razaosocial?.toUpperCase() ?? '';
                owner.idEndereco = enderecoOwner.idEndereco;
                const ownerSalvo = await manager.save(owner);
                let siteValue = dto?.idSite;
                if (!siteValue || String(siteValue).trim() === '') {
                    siteValue = await this.idSiteLivre(manager, idSiteDoDelphi(dto.razaosocial ?? ''));
                }
                const install = new condo_entity_1.MlInstall();
                install.id = dto.uuidInstall;
                install.site = siteValue;
                install.description = dto.razaosocial?.toUpperCase() ?? '';
                install.idOwner = ownerSalvo.idOwner;
                if (dto.nmIntegrador) {
                    const integrador = await manager.findOne(MlIntegrador_entity_1.MlIntegrador, {
                        where: {
                            nmIntegrador: dto.nmIntegrador,
                        }
                    });
                    if (!integrador) {
                        throw new appError_1.AppError('Integrador não encontrado', 400);
                    }
                    install.idIntegrador = integrador.idIntegrador;
                }
                const installSalva = await manager.save(install);
                const complementosSalvos = [];
                for (const tipo of dto.tipoComplemento) {
                    let cadTipoComplemento = await manager.findOne(MlTipoComplemento_entity_1.MlTipoComplemento, {
                        where: {
                            dsComplemento: tipo.dsComplemento,
                        }
                    });
                    if (cadTipoComplemento === undefined || cadTipoComplemento === null) {
                        cadTipoComplemento = new MlTipoComplemento_entity_1.MlTipoComplemento();
                        cadTipoComplemento.dsComplemento = tipo.dsComplemento;
                        cadTipoComplemento = await manager.save(MlTipoComplemento_entity_1.MlTipoComplemento, cadTipoComplemento);
                    }
                    let tipoComplemento = new MlOwnerMlTipoComplemento_entity_1.MlOwnerMlTipoComplemento();
                    tipoComplemento.idTipoComplemento = cadTipoComplemento.idTipoComplemento;
                    tipoComplemento.ordem = tipo.ordem + 1;
                    tipoComplemento.idOwner = ownerSalvo.idOwner;
                    tipoComplemento.uuidTipoComplemento = tipo.uuidTipoComplemento;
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
                        cidade: {
                            ...enderecoOwner.cidade,
                        }
                    },
                    tipoComplemento: complementosSalvos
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
    async updateCondoInfo(data) {
        let condo = await this.mlInstallRepo.findOne({
            where: {
                id: data.id
            }
        });
        if (condo === undefined || condo === null)
            throw new Error('O condomínio informado é inválido');
        try {
            if (data?.description)
                condo.description = data.description;
            return await this.mlInstallRepo.save(condo, { reload: true });
        }
        catch (error) {
            const message = mssql_error_translators_1.MssqlErrorTranslator.translate(error);
            throw new Error(message.message);
        }
    }
    async updateCondo(dto) {
        return await this.dataSource.transaction(async (manager) => {
            try {
                const install = await manager.findOne(condo_entity_1.MlInstall, {
                    where: { id: dto.uuidInstall }
                });
                if (!install) {
                    throw new appError_1.AppError(`Condomínio ${dto.uuidInstall} não encontrado`, 404);
                }
                install.id = dto.uuidInstall ?? install.id;
                install.site = dto.idSite ?? install.site;
                install.description = dto.razaosocial?.toUpperCase() ?? install.description;
                if (dto.nmIntegrador) {
                    const integrador = await manager.findOne(MlIntegrador_entity_1.MlIntegrador, {
                        where: {
                            nmIntegrador: dto.nmIntegrador,
                        }
                    });
                    if (!integrador) {
                        throw new appError_1.AppError('Integrador não encontrado', 400);
                    }
                    install.idIntegrador = integrador.idIntegrador;
                }
                const installSalva = await manager.save(install);
                const owner = await manager.findOne(MlOwner_entity_1.MlOwner, {
                    where: { idOwner: install.idOwner }
                });
                owner.cnpj = dto.cnpj ?? owner.cnpj;
                owner.razaoSocial = dto.razaosocial?.toUpperCase() ?? owner.razaoSocial;
                const ownerSalvo = await manager.save(owner);
                const endereco = await manager.findOne(MlEndereco_entity_1.MlEnderecoModel, {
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
                            let cidade = await manager.findOne(MlCidade_entity_1.MlCidadeModel, {
                                where: { dsCidade: dsCidadeNorm }
                            });
                            if (!cidade) {
                                let uf = null;
                                if (dsUfNorm && dsUfNorm.trim() !== '') {
                                    uf = await manager.findOne(MlUf_entity_1.MlUfModel, {
                                        where: { dsUf: dsUfNorm }
                                    });
                                    if (!uf) {
                                        uf = new MlUf_entity_1.MlUfModel();
                                        uf.dsUf = dsUfNorm;
                                        uf = await manager.save(uf);
                                    }
                                }
                                cidade = new MlCidade_entity_1.MlCidadeModel();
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
                const mcm = await manager.find(Modulocker_entity_1.Modulocker, {
                    where: { idInstall: install.idx }
                });
                const idsMcm = mcm?.map(mcms => mcms.idMcm);
                const complementosSalvos = [];
                if (dto.tipoComplemento) {
                    await manager.delete(MlOwnerMlTipoComplemento_entity_1.MlOwnerMlTipoComplemento, { idOwner: install.idOwner });
                    if (mcm.length > 0) {
                        await manager.delete(MlMcmMlTipoComplemento_entity_1.MlMcmMlTipoComplemento, {
                            idMcm: (0, typeorm_2.In)(idsMcm)
                        });
                    }
                    for (const tipo of dto.tipoComplemento) {
                        if (!tipo.dsComplemento) {
                            throw new appError_1.AppError(`Descrição do complemento não foi informado`, 404);
                        }
                        let cadTipoComplemento = await manager.findOne(MlTipoComplemento_entity_1.MlTipoComplemento, {
                            where: {
                                dsComplemento: tipo.dsComplemento,
                            }
                        });
                        if (cadTipoComplemento === undefined || cadTipoComplemento === null) {
                            cadTipoComplemento = new MlTipoComplemento_entity_1.MlTipoComplemento();
                            cadTipoComplemento.dsComplemento = tipo.dsComplemento;
                            cadTipoComplemento = await manager.save(MlTipoComplemento_entity_1.MlTipoComplemento, cadTipoComplemento);
                        }
                        const tipoComplementoOwner = new MlOwnerMlTipoComplemento_entity_1.MlOwnerMlTipoComplemento();
                        tipoComplementoOwner.idTipoComplemento = cadTipoComplemento.idTipoComplemento;
                        tipoComplementoOwner.ordem = tipo.ordem + 1;
                        tipoComplementoOwner.idOwner = ownerSalvo.idOwner;
                        await manager.save(tipoComplementoOwner);
                        if (mcm.length > 0) {
                            for (const item of mcm) {
                                const tipoComplementoMcm = new MlMcmMlTipoComplemento_entity_1.MlMcmMlTipoComplemento();
                                tipoComplementoMcm.idMcm = item.idMcm;
                                tipoComplementoMcm.idTipoComplemento = cadTipoComplemento.idTipoComplemento;
                                tipoComplementoMcm.ordem = tipo.ordem + 1;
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
                        const enderecoMcm = await manager.findOne(MlEndereco_entity_1.MlEnderecoModel, {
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
                                const cidade = await manager.findOne(MlCidade_entity_1.MlCidadeModel, {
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
    async deleteCondo(uuidInstall) {
        try {
            await this.dataSource.query(`EXEC dbo.sp_DeletarCondominio @uuidInstall = @0`, [uuidInstall]);
        }
        catch (error) {
            if (error instanceof appError_1.AppError) {
                throw error;
            }
            const message = mssql_error_translators_1.MssqlErrorTranslator.translate(error);
            throw new Error(message.message);
        }
    }
    async importCondo(uuidInstall) {
        try {
            const install = await this.mlInstallRepo.findOne({
                where: { id: uuidInstall }
            });
            if (!install) {
                throw new appError_1.AppError('Condomínio não encontrado', 404);
            }
            const ownerRepo = this.dataSource.getRepository(MlOwner_entity_1.MlOwner);
            const owner = await ownerRepo.findOne({
                where: { idOwner: install.idOwner }
            });
            if (!owner) {
                throw new appError_1.AppError('Dados do proprietário não encontrados', 404);
            }
            const enderecoRepo = this.dataSource.getRepository(MlEndereco_entity_1.MlEnderecoModel);
            const endereco = await enderecoRepo.findOne({
                where: { idEndereco: owner.idEndereco },
                relations: ['cidade', 'cidade.uf']
            });
            let nmIntegrador = undefined;
            if (install.idIntegrador) {
                const integradorRepo = this.dataSource.getRepository(MlIntegrador_entity_1.MlIntegrador);
                const integrador = await integradorRepo.findOne({
                    where: { idIntegrador: install.idIntegrador }
                });
                if (integrador) {
                    nmIntegrador = integrador.nmIntegrador;
                }
            }
            const complementosRepo = this.dataSource.getRepository(MlOwnerMlTipoComplemento_entity_1.MlOwnerMlTipoComplemento);
            const cadComplementosRepo = this.dataSource.getRepository(MlTipoComplemento_entity_1.MlTipoComplemento);
            const ownerComplementos = await complementosRepo.find({
                where: { idOwner: owner.idOwner }
            });
            const complementosFormatados = await Promise.all(ownerComplementos.map(async (comp) => {
                const cadTipo = await cadComplementosRepo.findOne({
                    where: { idTipoComplemento: comp.idTipoComplemento }
                });
                return {
                    ...comp,
                    ordem: comp.ordem,
                    dsComplemento: cadTipo ? cadTipo.dsComplemento : ''
                };
            }));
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
exports.CondoLegacyService = CondoLegacyService;
exports.CondoLegacyService = CondoLegacyService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(condo_entity_1.MlInstall, database_con_names_1.DatabaseConnection.Legacy)),
    __param(1, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.DataSource])
], CondoLegacyService);
//# sourceMappingURL=condo-legacy.service.js.map