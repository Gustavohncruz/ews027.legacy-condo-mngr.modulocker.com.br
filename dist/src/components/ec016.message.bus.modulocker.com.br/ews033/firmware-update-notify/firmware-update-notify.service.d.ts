import { ClientProxy } from "@nestjs/microservices";
import { FirmwareUpdateNotifyRequestInterface } from "./types/firmware-update-notify-request.interface";
import { FirmwareUpdateNotifyResponse } from "./types/firmware-update-notify-response.interface";
export declare class BusFirmwareUpdateNotifyService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    notify(data: FirmwareUpdateNotifyRequestInterface): Promise<FirmwareUpdateNotifyResponse>;
}
