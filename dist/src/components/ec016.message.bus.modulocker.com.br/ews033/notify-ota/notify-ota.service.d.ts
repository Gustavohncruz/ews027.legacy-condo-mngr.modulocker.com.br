import { ClientProxy } from "@nestjs/microservices";
import { NotifyOtaRequestInterface } from "./types/notify-ota-request.interface";
import { NotifyOtaResponse } from "./types/notify-ota-response.interface";
export declare class BusNotifyOtaService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    notify(data: NotifyOtaRequestInterface): Promise<NotifyOtaResponse>;
}
