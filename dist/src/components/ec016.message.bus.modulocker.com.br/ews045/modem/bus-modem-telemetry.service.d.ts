import { ClientProxy } from "@nestjs/microservices";
import { ModemTelemetryWriteRequestInterface } from "src/components/ec010.types.modulocker.com.br/modem/modem-telemetry.interface";
import { MessageBusResponse } from "../../message-bus-response.interface";
export declare class BusModemTelemetryService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    writeTelemetry(data: ModemTelemetryWriteRequestInterface): Promise<MessageBusResponse>;
}
