import { ClientProxy } from "@nestjs/microservices";
import { AtrioCallActionInterface } from "src/components/ec010.types.modulocker.com.br/atrio/call-action/call-action.interface";
export declare class BusAtrioPaymentResultService {
    private readonly client;
    constructor(client: ClientProxy);
    notify(data: AtrioCallActionInterface): Promise<any>;
}
