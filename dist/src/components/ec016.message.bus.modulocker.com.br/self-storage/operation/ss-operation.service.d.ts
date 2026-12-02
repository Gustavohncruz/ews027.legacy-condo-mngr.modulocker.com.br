import { ClientProxy } from "@nestjs/microservices";
import { OperationModulockerInterface } from "src/components/ec010.types.modulocker.com.br/self-storage/operation/operation-moduloker.interface";
import { OperationReqInterface } from "src/components/ec010.types.modulocker.com.br/self-storage/operation/operation-request.interface";
export declare class BusOperationService {
    private readonly client;
    constructor(client: ClientProxy);
    getOperation(data: OperationReqInterface): Promise<OperationModulockerInterface>;
}
