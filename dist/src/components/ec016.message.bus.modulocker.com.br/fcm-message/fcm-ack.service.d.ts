import { ClientProxy } from "@nestjs/microservices";
import { FcmAckReqInterface, FcmAckResInterface } from "src/components/ec010.types.modulocker.com.br/ews003/firebase";
export declare class BusFcmAckService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    ack(data: FcmAckReqInterface): Promise<FcmAckResInterface>;
}
