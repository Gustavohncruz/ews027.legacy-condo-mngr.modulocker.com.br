import { TemplateNodeDTO } from "../../nodeTemplate/type/nodeTemplate-update.dto";
import { ModuleInsertInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/module/module-insert.interface";
export declare class ModuleInsertDTO implements ModuleInsertInterface {
    snMcm: string;
    box: TemplateNodeDTO[];
}
