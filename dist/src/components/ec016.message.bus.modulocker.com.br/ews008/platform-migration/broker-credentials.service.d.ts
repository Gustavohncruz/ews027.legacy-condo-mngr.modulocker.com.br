import { ClientProxy } from "@nestjs/microservices";
import { BrokerCredentialsGetRequestInterface, BrokerCredentialsGetResponseInterface } from "./types/broker-credentials.interface";
export declare class BusDeviceBrokerCredentialsService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    get(data: BrokerCredentialsGetRequestInterface): Promise<BrokerCredentialsGetResponseInterface>;
}
