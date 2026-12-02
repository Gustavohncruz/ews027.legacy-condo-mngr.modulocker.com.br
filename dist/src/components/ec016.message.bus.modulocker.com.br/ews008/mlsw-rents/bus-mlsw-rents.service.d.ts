import { ClientProxy } from "@nestjs/microservices";
import { MlswRentsWriteRequestInterface, MlswRentsWriteResultInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-rent.interface";
export declare class BusMlswRentsService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    writeRents(data: MlswRentsWriteRequestInterface): Promise<MlswRentsWriteResultInterface>;
}
