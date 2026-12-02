import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { PlatformActionRequestInterface } from "src/components/ec010.types.modulocker.com.br/platform-health/platform-action.interface";
import { PlatformHealthProbeRequestInterface } from "src/components/ec010.types.modulocker.com.br/platform-health/platform-indicator.interface";
export declare class BusNotificationHealthService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    probe(request: PlatformHealthProbeRequestInterface): Promise<MessageBusResponse>;
    runAction(request: PlatformActionRequestInterface): Promise<MessageBusResponse>;
    private call;
}
