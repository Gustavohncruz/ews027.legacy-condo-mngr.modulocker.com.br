import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../message-bus-response.interface";
import { AppBffEmptyBoxesByCondoRequest } from "./types/app-bff-read.interface";
export declare class BusAppBffDeviceService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    emptyBoxes(request: AppBffEmptyBoxesByCondoRequest): Promise<MessageBusResponse>;
    private ask;
}
