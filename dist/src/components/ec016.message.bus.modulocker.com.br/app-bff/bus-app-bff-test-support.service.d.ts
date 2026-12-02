import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../message-bus-response.interface";
import { Dev006DeliveryCreateRequest, Dev006DeliveryPickupRequest, Dev027DeliveryCreateRequest, Dev027DeliveryPickupRequest, Dev027MakeManagerRequest, Dev027ModulockerRequest, Dev034MakeManagerRequest, Dev034RecipientCreateRequest, Dev027RecipientCreateRequest, DevActivationCodeRequest, DevCondoRequest, DevDeliveryRecipientRequest } from "./types/test-support.interface";
export declare class BusAppBffTestSupportService {
    private readonly client034;
    private readonly client027;
    private readonly client006;
    private readonly logger;
    constructor(client034: ClientProxy, client027: ClientProxy, client006: ClientProxy);
    activationCode034(request: DevActivationCodeRequest): Promise<MessageBusResponse>;
    condo034(request: DevCondoRequest): Promise<MessageBusResponse>;
    makeManager034(request: Dev034MakeManagerRequest): Promise<MessageBusResponse>;
    deliveryRecipient034(request: DevDeliveryRecipientRequest): Promise<MessageBusResponse>;
    recipientCreate034(request: Dev034RecipientCreateRequest): Promise<MessageBusResponse>;
    recipientCreate027(request: Dev027RecipientCreateRequest): Promise<MessageBusResponse>;
    deliveryCreate006(request: Dev006DeliveryCreateRequest): Promise<MessageBusResponse>;
    deliveryPickup006(request: Dev006DeliveryPickupRequest): Promise<MessageBusResponse>;
    activationCode027(request: DevActivationCodeRequest): Promise<MessageBusResponse>;
    modulocker027(request: Dev027ModulockerRequest): Promise<MessageBusResponse>;
    makeManager027(request: Dev027MakeManagerRequest): Promise<MessageBusResponse>;
    deliveryCreate027(request: Dev027DeliveryCreateRequest): Promise<MessageBusResponse>;
    deliveryPickup027(request: Dev027DeliveryPickupRequest): Promise<MessageBusResponse>;
    private ask;
}
