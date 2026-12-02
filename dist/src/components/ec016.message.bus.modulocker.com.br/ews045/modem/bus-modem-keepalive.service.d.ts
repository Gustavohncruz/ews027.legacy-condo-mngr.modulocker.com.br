import { ClientProxy } from "@nestjs/microservices";
import { ModemKeepaliveWriteRequestInterface } from "src/components/ec010.types.modulocker.com.br/modem/modem-keepalive.interface";
import { MessageBusResponse } from "../../message-bus-response.interface";
export declare class BusModemKeepaliveService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    writeKeepalive(data: ModemKeepaliveWriteRequestInterface): Promise<MessageBusResponse>;
}
