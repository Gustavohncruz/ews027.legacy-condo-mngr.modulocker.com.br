import { CondoLegacyService } from "src/common/services/delphi/condo/condo-legacy.service";
import { FilterData } from "src/components/ec018.query-filter.modulocker.com.br/core/filter-extractor.decorator";
import { CondoInsertDTO, CondoUpdateDTO } from "./types/condo-update.dto";
export declare class CondoController {
    private readonly condoService;
    constructor(condoService: CondoLegacyService);
    handleInsert(dto: CondoInsertDTO): Promise<any>;
    DeleteCondo(uuidInstall: string): Promise<void>;
    handleEdit(dto: CondoUpdateDTO): Promise<any>;
    handleList(filter: FilterData): Promise<import("../../../components/ec010.types.modulocker.com.br/condo-admin/query-result.interface").QueryFormaterInterface>;
    handleSize(filter: FilterData): Promise<number>;
    handleFilters(): Promise<{
        filters: any[];
        ordenations: any[];
    }>;
    importCondo(uuidInstall: string): Promise<any>;
}
