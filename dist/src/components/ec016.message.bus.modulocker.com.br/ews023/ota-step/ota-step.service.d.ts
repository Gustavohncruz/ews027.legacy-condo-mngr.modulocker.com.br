import { ClientProxy } from "@nestjs/microservices";
import { OtaStepRequestInterface } from "./types/ota-step-request.interface";
export declare class BusOtaStepService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    report(data: OtaStepRequestInterface): Promise<boolean>;
}
