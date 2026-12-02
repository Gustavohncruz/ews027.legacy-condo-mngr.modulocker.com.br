import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { ListAndCountService } from "src/components/list-and-count/list-and-count.service";
import { DataSource, In, Repository } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { AppError } from "src/common/exceptions/appError";
import { MssqlErrorTranslator } from "src/components/list-and-count/mssql-error-translators";
import { MlMcmComplementoPadrao } from "src/common/models/delphi/MlMcmComplementoPadrao/MlMcmComplementoPadrao.entity";
import { ComplementDefaultInsertDTO } from "src/common/controllers/complementDefault/types/complementDefault-insert.dto";
import { Modulocker } from "src/common/models/delphi/MlMcm/Modulocker.entity";
import { MlOwnerMlTipoComplemento } from "src/common/models/delphi/MlOwnerMlTipoComplemento/MlOwnerMlTipoComplemento.entity";
import { MlEnderecoModel } from "src/common/models/delphi/MlEndereco/MlEndereco.entity";
import { MlTipoComplemento } from "src/common/models/delphi/MlTipoComplemento/MlTipoComplemento.entity";
import { MlMcm } from "src/common/models/delphi/MlMcm/MlMcm.entity";
import { uuidEquals } from "src/common/helper/uuid-compare.helper";

@Injectable()
export class ComplementDefaultService extends ListAndCountService<MlMcmComplementoPadrao> {

    protected entityClass: any;

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private dataSource: DataSource
    ) {
        super();
        this.entityClass = MlMcmComplementoPadrao;
        this.relations = [

        ]
    }

    /**
    * @brief Insere Complemento Padrão do Modulocker
    */
    async upsertComplementDefaultModulocker(dto: ComplementDefaultInsertDTO): Promise<any> {

        return await this.dataSource.transaction(async (manager) => {
            try {
                const mcm = await manager.findOne(MlMcm, {
                    where: {
                        snMcm: dto.snMcm,
                    },
                    relations: [
                        'endereco'
                    ]
                });

                if (mcm === undefined || mcm === null) throw new AppError('Modulocker inválido', 400)

                if (dto.complementoPadrao === undefined || dto.complementoPadrao === null) throw new AppError('Nenhum complemento informado', 400)

                await manager.delete(MlMcmComplementoPadrao, { endereco: mcm.endereco });

                if (dto.complementoPadrao && dto.complementoPadrao.length > 0) {
                    // array só com os UUIDs enviados
                    const uuidsEnviados = dto.complementoPadrao.map(comp => comp.uuidTipoComplemento);

                    const tiposCompEmMemoria = await manager.find(MlOwnerMlTipoComplemento, {
                        where: { uuidTipoComplemento: In(uuidsEnviados) },
                        relations: [
                            'tipoComplemento'
                        ]
                    });

                    const complementosPadraoToSave = [];

                    for (const [index, comp] of dto.complementoPadrao.entries()) {

                        const tipoComp = tiposCompEmMemoria.find(t => uuidEquals(t.uuidTipoComplemento, comp.uuidTipoComplemento));

                        if (!tipoComp) {
                            throw new AppError(`Tipo de complemento não encontrado: ${comp.uuidTipoComplemento}`, 400);
                        }

                        const compPadrao = new MlMcmComplementoPadrao();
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

            } catch (error) {

                if (error instanceof AppError) {
                    throw error;
                }

                const message = MssqlErrorTranslator.translate(error);
                throw new Error(message.message);
            }
        });
    }

    async deleteComplementDefaultModulocker(uuidMcm: string): Promise<void> {

        try {
            if (!uuidMcm) {
                throw new AppError('UUID Modulocker não informado');
            }

            const mcm = await this.dataSource.manager.findOne(Modulocker, {
                where: {
                    uuidMcm: uuidMcm,
                }
            });

            if (!mcm) {
            throw new AppError('Modulocker não encontrado');
        }

            await this.dataSource.query(
                `DELETE FROM MLMCM_COMPLEMENTOPADRAO WHERE IDENDERECO = @0`,
                [mcm.idEndereco]
            );

        } catch (error) {

            if (error instanceof AppError) {
                throw error;
            }

            const message = MssqlErrorTranslator.translate(error);
            throw new Error(message.message);
        }

    }

}