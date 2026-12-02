import { ModuleService } from "src/common/services/delphi/module/module.service";
import { ModuleInsertDTO } from "./types/module-insert.dto";
export declare class ModuleController {
    private readonly moduleService;
    constructor(moduleService: ModuleService);
    InsertModule(dto: ModuleInsertDTO): Promise<any>;
    DeleteModule(uuidUnidadeLogica: string): Promise<void>;
}
