import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { ListAndCountService } from "src/components/list-and-count/list-and-count.service";
import { DataSource, In, Repository } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { MlComplemento } from "src/common/models/delphi/MlComplemento/MlComplemento.entity";
import { MlTipoComplemento } from "src/common/models/delphi/MlTipoComplemento/MlTipoComplemento.entity";
import { AppError } from "src/common/exceptions/appError";
import { MssqlErrorTranslator } from "src/components/list-and-count/mssql-error-translators";
import { MlOwnerMlTipoComplemento } from "src/common/models/delphi/MlOwnerMlTipoComplemento/MlOwnerMlTipoComplemento.entity";

@Injectable()
export class ComplementService extends ListAndCountService<MlComplemento> {

    protected entityClass: any;

    constructor(         
        @InjectRepository(MlComplemento, DatabaseConnection.Legacy)
        private readonly mlComplementoRepo: Repository<MlComplemento>,
        @InjectRepository(MlTipoComplemento, DatabaseConnection.Legacy)
        private readonly mlTipoComplementoRepo: Repository<MlTipoComplemento>,  
        @InjectDataSource(DatabaseConnection.Legacy)   
        private dataSource: DataSource
    ) {
        super();
        this.repository = mlComplementoRepo;
        this.entityClass = MlComplemento;
        this.relations = [

        ]
    }    

    /**
     * @brief pesquisa o tipo de complemento
     * @param uuidTipoComplemento 
     * @returns 
     */
    async findByUuidTipoComplemento(uuidTipoComplemento: string): Promise<MlTipoComplemento> {

        let tipoComplemento: MlTipoComplemento = await this.mlTipoComplementoRepo.findOne({
            where: {
                uuidTipoComplemento: uuidTipoComplemento
            }
        })

        if (!tipoComplemento)
            throw new AppError('Tipo de complemento não encontrado');       

        return tipoComplemento;
    } 
    
    async deleteTipoComplementoCondo(uuidTipoComplementoCondo: string): Promise<void> {

        try {
            if(!uuidTipoComplementoCondo){
                throw new AppError('UUID Tipo Complemento não informado');  
            }
            
            await this.dataSource.query(
                `DELETE FROM MLOWNER_MLTIPOCOMPLEMENTO WHERE UUIDTIPOCOMPLEMENTO = @0`, 
                    [uuidTipoComplementoCondo]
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