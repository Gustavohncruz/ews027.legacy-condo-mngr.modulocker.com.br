import { MlMcm } from "src/common/models/delphi/MlMcm/MlMcm.entity";
import { ModulockerService } from "src/common/services/delphi/modulocker/modulocker.service";
import { FilterData } from "src/components/ec018.query-filter.modulocker.com.br/core/filter-extractor.decorator";
import { ModulockerPatchDTO, ModulockerUpdateDTO } from "./types/modulocker-update.dto";
import { ModulockerInsertDTO } from "./types/modulocker-insert.dto";
import { Response } from 'express';
export declare class ModulockerController {
    private readonly modulockerService;
    constructor(modulockerService: ModulockerService);
    handleListModulockers(filter: FilterData): Promise<import("../../../components/ec010.types.modulocker.com.br/condo-admin/query-result.interface").QueryFormaterInterface>;
    handleSizeOfModulockers(filter: FilterData): Promise<number>;
    handleFilters(): Promise<{
        filters: any[];
        ordenations: any[];
    }>;
    handleUpdateDescription(dto: ModulockerUpdateDTO): Promise<MlMcm>;
    handleInsertModulockers(dto: ModulockerInsertDTO): Promise<any>;
    handlePatchModulocker(dto: ModulockerPatchDTO): Promise<any>;
    DeleteCondo(uuidMcm: string): Promise<void>;
    keepAliveMCM(snMcm: string, res: Response): Promise<Response<any, Record<string, any>>>;
    importModulockerCondo(uuidInstall: string): Promise<any[]>;
}
