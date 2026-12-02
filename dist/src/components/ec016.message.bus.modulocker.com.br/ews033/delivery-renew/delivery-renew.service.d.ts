import { ClientProxy } from "@nestjs/microservices";
import { DeliveryRenewRequestInterface } from "./types/delivery-renew-request.interface";
import { DeliveryRenewResponse } from "./types/delivery-renew-response.interface";
export declare class BusDeliveryRenewService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    renew(data: DeliveryRenewRequestInterface): Promise<DeliveryRenewResponse>;
}
