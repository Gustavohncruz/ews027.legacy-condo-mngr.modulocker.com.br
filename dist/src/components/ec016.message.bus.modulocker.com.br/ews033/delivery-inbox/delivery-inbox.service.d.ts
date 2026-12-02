import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { DeliveryInboxExhaustedListRequest, DeliveryInboxRetriggerRequest } from "src/components/ec010.types.modulocker.com.br/ews033/delivery-inbox/delivery-inbox-exhausted.interface";
import { SyncTimelineRequest } from "src/components/ec010.types.modulocker.com.br/ews033/sync-timeline/sync-timeline.interface";
import { DeliveryInboxSummaryRequest } from "src/components/ec010.types.modulocker.com.br/ews033/delivery-inbox/delivery-inbox-summary.interface";
export declare class BusDeliveryInboxService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    listExhausted(request: DeliveryInboxExhaustedListRequest): Promise<MessageBusResponse>;
    retrigger(request: DeliveryInboxRetriggerRequest): Promise<MessageBusResponse>;
    discard(request: DeliveryInboxRetriggerRequest): Promise<MessageBusResponse>;
    timeline(request: SyncTimelineRequest): Promise<MessageBusResponse>;
    summary(request: DeliveryInboxSummaryRequest): Promise<MessageBusResponse>;
    private call;
}
