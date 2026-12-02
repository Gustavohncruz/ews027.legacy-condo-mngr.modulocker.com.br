import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { MlMcm } from "src/common/models/delphi/MlMcm/MlMcm.entity";
import { ListAndCountService } from "src/components/list-and-count/list-and-count.service";
import { DataSource, In, Repository } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { MlNotifMcm } from "src/common/models/delphi/MlNotifMcm/MlNotifMcm.entity";
import { NotifMcmInsertDTO } from "src/common/controllers/notifmcm/types/notifmcm.dto";
import { AppError } from "src/common/exceptions/appError";
import { MssqlErrorTranslator } from "src/components/list-and-count/mssql-error-translators";
import { getUtcDate } from "src/common/helper/utcDate.helper";

@Injectable()
export class NotifMcmService extends ListAndCountService<MlNotifMcm> {

    protected entityClass: any;

    constructor(
        @InjectRepository(MlNotifMcm, DatabaseConnection.Legacy)
        private readonly mlNotifMcmRepo: Repository<MlNotifMcm>,        
        @InjectRepository(MlMcm, DatabaseConnection.Legacy)
        @InjectDataSource(DatabaseConnection.Legacy)
        private dataSource: DataSource
    ) {
        super();
        this.repository = mlNotifMcmRepo;
        this.entityClass = MlNotifMcm;
    }

    /**
     * @brief Insere evento do Modulocker
     */
    async insertNotifMcm(dto: NotifMcmInsertDTO): Promise<any> {
        try {

            const boxResult = await this.dataSource.query(`
                SELECT B.IDBOX
                FROM MLBOX B WITH(NOLOCK) 
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( B.IDUNIDADELOGICA = UL.IDUNIDADELOGICA ) 
                JOIN MLMODULE M WITH(NOLOCK) ON ( UL.IDMODULE = M.IDMODULE ) 
                JOIN MLMCM MCM WITH(NOLOCK) ON ( M.IDMCM = MCM.IDMCM )
                WHERE B.TAG = @0 AND M.IDMCM = @1
            `, [dto.tag, dto.idMcm]);
            
            const box = boxResult.length > 0 ? boxResult[0] : null;

            const notifMcm = this.mlNotifMcmRepo.create({
                mcm: { idMcm: dto.idMcm },
                cdNotif: dto.cdNotif,
                tgNotif: dto.tgNotif,
                dtNotif: dto.dtNotif,
                msg: dto.msg  || undefined,
                argNotif: dto.argNotif  || undefined,
                dtComm: getUtcDate(),
                obj: dto.obj || undefined,
            });
            
            if (box) {
                notifMcm.box = { idBox: box.IDBOX } as any;
            }
            
            await this.mlNotifMcmRepo.save(notifMcm);

        } catch (error) {

            if (error instanceof AppError) {
                throw error;
            }

            const translatedError = MssqlErrorTranslator.translate(error);            
            
            throw new InternalServerErrorException(translatedError.message);
        }
    }


}