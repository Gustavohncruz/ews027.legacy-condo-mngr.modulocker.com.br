import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { ModulockerUpsertReqInterface } from "src/components/ec010.types.modulocker.com.br/ews034/modulocker/modulocker-upsert-req.interface";
export declare class Bus034ModulockerService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    upsertModulocker(data: ModulockerUpsertReqInterface): Promise<MessageBusResponse>;
}
