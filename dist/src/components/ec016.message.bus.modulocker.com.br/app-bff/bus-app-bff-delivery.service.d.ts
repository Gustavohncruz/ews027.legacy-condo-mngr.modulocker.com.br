import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../message-bus-response.interface";
import { AppBffDeliveryReadRequest, AppBffDeliveryStatusRequest, AppBffDeliveryCountRequest, AppBffRecipientDeliveryCountRequest, AppBffCondoDeliveryReadRequest, AppBffDeliveryTicketRequest, AppBffDeliveryActionRequest, AppBffOccupiedBoxesRequest } from "./types/app-bff-read.interface";
export declare class BusAppBffDeliveryService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    readDeliveries(request: AppBffDeliveryReadRequest): Promise<MessageBusResponse>;
    readDeliveryStatus(request: AppBffDeliveryStatusRequest): Promise<MessageBusResponse>;
    countDeliveries(request: AppBffDeliveryCountRequest): Promise<MessageBusResponse>;
    countRecipientDeliveries(request: AppBffRecipientDeliveryCountRequest): Promise<MessageBusResponse>;
    readCondoDeliveries(request: AppBffCondoDeliveryReadRequest): Promise<MessageBusResponse>;
    collectTicket(request: AppBffDeliveryTicketRequest): Promise<MessageBusResponse>;
    appendTicket(request: AppBffDeliveryTicketRequest): Promise<MessageBusResponse>;
    boxResolveTicket(request: AppBffDeliveryTicketRequest): Promise<MessageBusResponse>;
    renewDelivery(request: AppBffDeliveryActionRequest): Promise<MessageBusResponse>;
    cancelDelivery(request: AppBffDeliveryActionRequest): Promise<MessageBusResponse>;
    occupiedBoxes(request: AppBffOccupiedBoxesRequest): Promise<MessageBusResponse>;
    private ask;
}
