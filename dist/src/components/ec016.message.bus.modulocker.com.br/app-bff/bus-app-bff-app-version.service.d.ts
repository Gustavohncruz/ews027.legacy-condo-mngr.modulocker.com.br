import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../message-bus-response.interface";
import { AppBffAppVersionReadRequest } from "./types/app-bff-read.interface";
export declare class BusAppBffAppVersionService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    readAppVersion(request: AppBffAppVersionReadRequest): Promise<MessageBusResponse>;
}
