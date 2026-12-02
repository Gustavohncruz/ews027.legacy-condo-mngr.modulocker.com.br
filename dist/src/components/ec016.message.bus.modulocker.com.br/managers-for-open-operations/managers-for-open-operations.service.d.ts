import { ClientProxy } from "@nestjs/microservices";
import { ManagerForOpenOperationsInterface } from "src/components/ec010.types.modulocker.com.br/user/managers-for-open-operations.interface";
export declare class BusManagersForOpenOperationsService {
    private readonly client;
    constructor(client: ClientProxy);
    list(): Promise<ManagerForOpenOperationsInterface[]>;
}
