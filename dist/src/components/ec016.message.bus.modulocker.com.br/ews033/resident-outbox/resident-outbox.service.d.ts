import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { ResidentOutboxFailedListRequest, ResidentOutboxRetriggerRequest } from "src/components/ec010.types.modulocker.com.br/ews033/resident-outbox/resident-outbox-failed.interface";
import { SyncTimelineRequest } from "src/components/ec010.types.modulocker.com.br/ews033/sync-timeline/sync-timeline.interface";
export declare class BusResidentOutboxService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    listFailed(request: ResidentOutboxFailedListRequest): Promise<MessageBusResponse>;
    retrigger(request: ResidentOutboxRetriggerRequest): Promise<MessageBusResponse>;
    cancel(request: ResidentOutboxRetriggerRequest): Promise<MessageBusResponse>;
    timeline(request: SyncTimelineRequest): Promise<MessageBusResponse>;
    private call;
}
