import { ClientProxy } from "@nestjs/microservices";
import { DeliveryCancelRequestInterface } from "./types/delivery-cancel-request.interface";
import { DeliveryCancelResponse } from "./types/delivery-cancel-response.interface";
export declare class BusDeliveryCancelService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    cancel(data: DeliveryCancelRequestInterface): Promise<DeliveryCancelResponse>;
}
