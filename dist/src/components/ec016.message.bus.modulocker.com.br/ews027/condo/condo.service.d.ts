import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { CreateDelphiCondoInterface, UpdateDelphiCondoInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi-condo/create-delphi-condo.interface";
export declare class BusCondoService {
    private readonly client;
    constructor(client: ClientProxy);
    createCondo(data: CreateDelphiCondoInterface): Promise<MessageBusResponse>;
    deleteCondo(data: string): Promise<MessageBusResponse>;
    updateCondo(data: UpdateDelphiCondoInterface): Promise<MessageBusResponse>;
    importCondo(uuidInstall: string): Promise<MessageBusResponse>;
}
