import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { UpdateModulockerInterface } from "src/components/ec010.types.modulocker.com.br/modulocker/update-modulocker.interface";
import { CreateModulockerInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/modulocker/createModulocker.interface";
export declare class BusDelphiModulockerService {
    private readonly client;
    constructor(client: ClientProxy);
    createModulocker(data: CreateModulockerInterface): Promise<MessageBusResponse>;
    deleteModulocker(data: string): Promise<MessageBusResponse>;
    updateModulocker(data: UpdateModulockerInterface): Promise<MessageBusResponse>;
    processKeepAlive(snMcm: string): Promise<MessageBusResponse>;
    importModulockerCondo(uuidInstall: string): Promise<MessageBusResponse>;
}
