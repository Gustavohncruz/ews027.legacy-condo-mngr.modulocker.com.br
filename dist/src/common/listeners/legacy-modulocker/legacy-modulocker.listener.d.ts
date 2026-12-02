import { ModulockerService } from "src/common/services/delphi/modulocker/modulocker.service";
import { LegacyModulockerRequestDTO, ListLegacyModulockerRequestDTO } from "src/components/ec010.types.modulocker.com.br/legacy-modulocker/legacy-modulocker.interface";
export declare class LegacyModulockerListenerService {
    private readonly legacyModulocker;
    constructor(legacyModulocker: ModulockerService);
    handleGetSetting(payload: LegacyModulockerRequestDTO): Promise<import("../../models/delphi/MlMcm/MlMcm.entity").MlMcm>;
    handleGetModulockers(payload: ListLegacyModulockerRequestDTO): Promise<import("../../models/delphi/MlMcm/MlMcm.entity").MlMcm[]>;
}
