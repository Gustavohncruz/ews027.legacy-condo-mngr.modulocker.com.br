import { LegacyCondoFilter, LegacyCondoModulockerInfo } from "src/components/ec016.message.bus.modulocker.com.br/legacy-condo/types/legacy-condo.types";
import { QueryFormaterInterface } from "src/components/ec010.types.modulocker.com.br/condo-admin/query-result.interface";
import { ModulockerService } from "src/common/services/delphi/modulocker/modulocker.service";
import { LegacyModulockerInterface } from "src/components/ec010.types.modulocker.com.br/legacy-modulocker/legacy-modulocker.interface";
import { ModulockerAddressInfoInterface, RequestModulockerAddressInterface } from "src/components/ec010.types.modulocker.com.br/legacy-modulocker/request-modulocker-address.interfaces";
import { CreateModulockerInterface } from 'src/components/ec010.types.modulocker.com.br/ews027/delphi/modulocker/createModulocker.interface';
import { ModulockerPatchDTO } from 'src/common/controllers/modulocker/types/modulocker-update.dto';
import { MessageBusResponse } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";
export declare class BusModulockerController {
    private readonly modulockerService;
    constructor(modulockerService: ModulockerService);
    handleListModulocker(data: LegacyCondoFilter): Promise<QueryFormaterInterface>;
    handleSizeModulocker(data: LegacyCondoFilter): Promise<number>;
    handleUpdateModulocker(data: LegacyModulockerInterface): Promise<LegacyCondoModulockerInfo>;
    handleAddressByCondo(data: RequestModulockerAddressInterface): Promise<ModulockerAddressInfoInterface>;
    handleInsertModulockers(data: CreateModulockerInterface): Promise<MessageBusResponse>;
    handlePatchModulocker(data: ModulockerPatchDTO): Promise<MessageBusResponse>;
    DeleteModulocker(uuidMcm: string): Promise<MessageBusResponse>;
    processKeepAlive(snMcm: string): Promise<MessageBusResponse>;
    importModulockerCondo(uuidInstall: string): Promise<MessageBusResponse>;
}
