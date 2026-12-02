import { ListAndCountService } from "src/components/list-and-count/list-and-count.service";
import { DataSource, Repository } from "typeorm";
import { MlNotifMcm } from "src/common/models/delphi/MlNotifMcm/MlNotifMcm.entity";
import { NotifMcmInsertDTO } from "src/common/controllers/notifmcm/types/notifmcm.dto";
export declare class NotifMcmService extends ListAndCountService<MlNotifMcm> {
    private readonly mlNotifMcmRepo;
    private dataSource;
    protected entityClass: any;
    constructor(mlNotifMcmRepo: Repository<MlNotifMcm>, dataSource: DataSource);
    insertNotifMcm(dto: NotifMcmInsertDTO): Promise<any>;
}
