import { ListAndCountService } from "src/components/list-and-count/list-and-count.service";
import { DataSource, Repository } from "typeorm";
import { MlComplemento } from "src/common/models/delphi/MlComplemento/MlComplemento.entity";
import { MlTipoComplemento } from "src/common/models/delphi/MlTipoComplemento/MlTipoComplemento.entity";
export declare class ComplementService extends ListAndCountService<MlComplemento> {
    private readonly mlComplementoRepo;
    private readonly mlTipoComplementoRepo;
    private dataSource;
    protected entityClass: any;
    constructor(mlComplementoRepo: Repository<MlComplemento>, mlTipoComplementoRepo: Repository<MlTipoComplemento>, dataSource: DataSource);
    findByUuidTipoComplemento(uuidTipoComplemento: string): Promise<MlTipoComplemento>;
    deleteTipoComplementoCondo(uuidTipoComplementoCondo: string): Promise<void>;
}
