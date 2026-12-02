import { CondoInsertDTO, CondoUpdateDTO } from "src/common/controllers/condo/types/condo-update.dto";
import { CondoLegacyService } from "src/common/services/delphi/condo/condo-legacy.service";
import { QueryFormaterInterface } from "src/components/ec010.types.modulocker.com.br/condo-admin/query-result.interface";
import { LegacyCondoFilter, LegacyCondoInfoInterface } from "src/components/ec016.message.bus.modulocker.com.br/legacy-condo/types/legacy-condo.types";
import { MessageBusResponse } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";
export declare class BusCondoController {
    private readonly condoService;
    constructor(condoService: CondoLegacyService);
    handleGetCondoInfo(data: LegacyCondoFilter): Promise<QueryFormaterInterface>;
    handleGetCondoSize(data: LegacyCondoFilter): Promise<number>;
    handleUpdateCondo(data: LegacyCondoInfoInterface): Promise<LegacyCondoInfoInterface>;
    handleCreate(dto: CondoInsertDTO): Promise<MessageBusResponse>;
    DeleteCondo(uuidInstall: string): Promise<MessageBusResponse>;
    handleEdit(dto: CondoUpdateDTO): Promise<MessageBusResponse>;
    importCondo(uuidInstall: string): Promise<MessageBusResponse>;
}
