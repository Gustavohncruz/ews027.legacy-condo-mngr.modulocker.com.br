import { MessageBusResponse } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";
import { ComplementDefaultService } from 'src/common/services/delphi/complementDefault/complementDefault.service';
import { ComplementDefaultInsertInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/complementDefault/complementDefault-insert.interface";
export declare class BusComplementDefaultController {
    private readonly complementDefaultService;
    constructor(complementDefaultService: ComplementDefaultService);
    InsertComplementDefaultModulocker(data: ComplementDefaultInsertInterface): Promise<MessageBusResponse>;
    deleteComplementDefaultModulocker(uuidMcm: string): Promise<MessageBusResponse>;
}
