import { ClientProxy } from "@nestjs/microservices";
import { ModemResetPulseDoneWriteRequestInterface } from "src/components/ec010.types.modulocker.com.br/modem/modem-reset-pulse.interface";
import { MessageBusResponse } from "../../message-bus-response.interface";
export declare class BusModemResetPulseService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    writeResetPulseDone(data: ModemResetPulseDoneWriteRequestInterface): Promise<MessageBusResponse>;
}
