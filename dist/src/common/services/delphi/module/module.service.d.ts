import { ListAndCountService } from "src/components/list-and-count/list-and-count.service";
import { DataSource, Repository } from "typeorm";
import { MlInstall } from "src/common/models/delphi/Condo/condo.entity";
import { MlOwner } from "src/common/models/delphi/MlOwner/MlOwner.entity";
import { MlModule } from "src/common/models/delphi/MlModule/MlModule.entity";
import { MlTemplateBoxDetail } from "src/common/models/delphi/MlTemplateBoxDetail/MlTemplateBoxDetail.entity";
import { ModuleInsertDTO } from "src/common/controllers/module/types/module-insert.dto";
export declare class ModuleService extends ListAndCountService<MlModule> {
    private readonly mlInstallRepo;
    private readonly mlOwnerRepo;
    private readonly mlTemplateBoxDetailRepo;
    private dataSource;
    protected entityClass: any;
    constructor(mlInstallRepo: Repository<MlInstall>, mlOwnerRepo: Repository<MlOwner>, mlTemplateBoxDetailRepo: Repository<MlTemplateBoxDetail>, dataSource: DataSource);
    insertModule(dto: ModuleInsertDTO): Promise<any>;
    deleteModule(uuidUnidadeLogica: string): Promise<any>;
}
