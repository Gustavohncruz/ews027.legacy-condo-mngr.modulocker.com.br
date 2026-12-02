import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { AppActivationCheckRequest, AppActivationResendRequest, AppActivationStartRequest } from "./app-activation.interface";
export declare class BusDelphiAppActivationService {
    private readonly client;
    private readonly logger;
    private static readonly timeoutMs;
    constructor(client: ClientProxy);
    start(request: AppActivationStartRequest): Promise<MessageBusResponse>;
    check(request: AppActivationCheckRequest): Promise<MessageBusResponse>;
    resend(request: AppActivationResendRequest): Promise<MessageBusResponse>;
    private send;
}
