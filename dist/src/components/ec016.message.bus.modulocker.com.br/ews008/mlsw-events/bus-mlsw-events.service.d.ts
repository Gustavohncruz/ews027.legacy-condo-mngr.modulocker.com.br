import { ClientProxy } from "@nestjs/microservices";
import { MlswEventsWriteRequestInterface, MlswEventsWriteResultInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-event.interface";
export declare class BusMlswEventsService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    writeEvents(data: MlswEventsWriteRequestInterface): Promise<MlswEventsWriteResultInterface>;
}
