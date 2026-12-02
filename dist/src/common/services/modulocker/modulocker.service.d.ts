import { ListLegacyModulockerRequestDTO, MLegacyCondoInfo } from "src/components/ec010.types.modulocker.com.br/legacy-modulocker/legacy-modulocker.interface";
import { FilterData } from "src/components/ec018.query-filter.modulocker.com.br/core/filter-extractor.decorator";
import { ListAndCountService } from "src/components/list-and-count/list-and-count.service";
import { QueryFormaterInterface } from "src/components/ec010.types.modulocker.com.br/condo-admin/query-result.interface";
import { Repository } from "typeorm";
import { MlMcm } from "src/common/models/delphi/MlMcm/MlMcm.entity";
export declare class ModulockerService extends ListAndCountService<MlMcm> {
    private readonly mlMcmRepo;
    protected entityClass: any;
    constructor(mlMcmRepo: Repository<MlMcm>);
    private validaFilter;
    list(filter: FilterData): Promise<QueryFormaterInterface>;
    count(filter: FilterData): Promise<number>;
    findBySerialNumber(serialNumber: string): Promise<MlMcm>;
    findByCondoId(condoId: string): Promise<MlMcm[]>;
    listBySerialNumbers(dto: ListLegacyModulockerRequestDTO): Promise<MlMcm[]>;
    updateModulockerCondoInfo(data: MLegacyCondoInfo): Promise<MlMcm>;
}
