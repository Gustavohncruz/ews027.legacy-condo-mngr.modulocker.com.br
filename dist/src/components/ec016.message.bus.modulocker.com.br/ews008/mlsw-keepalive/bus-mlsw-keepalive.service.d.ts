import { ClientProxy } from "@nestjs/microservices";
import { MlswKeepaliveWriteRequestInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-keepalive.interface";
export declare class BusMlswKeepaliveService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    writeKeepalive(data: MlswKeepaliveWriteRequestInterface): Promise<boolean>;
}
