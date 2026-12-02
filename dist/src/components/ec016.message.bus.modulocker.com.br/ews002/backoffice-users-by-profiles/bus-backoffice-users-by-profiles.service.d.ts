import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { BackofficeUsersByProfilesRequestInterface } from "./backoffice-users-by-profiles.interface";
export declare class BusBackofficeUsersByProfilesService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    list(request: BackofficeUsersByProfilesRequestInterface): Promise<MessageBusResponse>;
}
