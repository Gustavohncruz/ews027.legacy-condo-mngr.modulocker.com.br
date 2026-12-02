import { ClientProxy } from "@nestjs/microservices";
import { MlGroupInterface } from "../../../ec010.types.modulocker.com.br/ews008/ml-group/ml-group.interface";
export declare class BusMlGroupService {
    private readonly client;
    constructor(client: ClientProxy);
    create(data: MlGroupInterface): Promise<any>;
    ensure(data: MlGroupInterface): Promise<any>;
}
