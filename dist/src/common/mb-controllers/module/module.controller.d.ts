import { MessageBusResponse } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";
import { ModuleService } from 'src/common/services/delphi/module/module.service';
import { ModuleInsertInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/module/module-insert.interface";
export declare class BusModuleController {
    private readonly moduleService;
    constructor(moduleService: ModuleService);
    InsertModule(data: ModuleInsertInterface): Promise<MessageBusResponse>;
    DeleteModule(uuidUnidadeLogica: string): Promise<MessageBusResponse>;
}
