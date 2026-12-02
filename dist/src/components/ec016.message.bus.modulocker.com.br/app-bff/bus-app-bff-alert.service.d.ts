import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../message-bus-response.interface";
import { AppBffAlertReadRequest, AppBffNotificationReadRequest } from "./types/app-bff-read.interface";
export declare class BusAppBffAlertService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    readAlerts(request: AppBffAlertReadRequest): Promise<MessageBusResponse>;
    readNotification(request: AppBffNotificationReadRequest): Promise<MessageBusResponse>;
    private ask;
}
