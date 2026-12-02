import { ClientProxy } from "@nestjs/microservices";
import { ModemFindBySerialRequestInterface, ModemFindBySerialResultInterface } from "src/components/ec010.types.modulocker.com.br/modem/modem-find.interface";
export declare class BusModemService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    findBySerial(data: ModemFindBySerialRequestInterface): Promise<ModemFindBySerialResultInterface>;
}
