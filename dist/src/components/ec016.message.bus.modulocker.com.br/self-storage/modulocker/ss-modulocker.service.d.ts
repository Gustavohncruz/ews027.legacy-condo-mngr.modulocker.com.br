import { ClientProxy } from "@nestjs/microservices";
import { SetElginPaymentUseInterface } from "src/components/ec010.types.modulocker.com.br/self-storage/elgin-payment/set-elgin-payment-req.interface";
export declare class BusSSModulockerService {
    private readonly client;
    constructor(client: ClientProxy);
    setElginPaymentSettings(data: SetElginPaymentUseInterface): Promise<any>;
}
