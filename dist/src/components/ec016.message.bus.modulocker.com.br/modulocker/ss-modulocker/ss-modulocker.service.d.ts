import { ClientProxy } from "@nestjs/microservices";
import { UseElginPaymentResInterface } from "src/components/ec010.types.modulocker.com.br/self-storage/elgin-payment/use-elgin-payment-res.interface";
export declare class BusModulockerService {
    private readonly client;
    constructor(client: ClientProxy);
    checkUseElginPayment(serialNumber: string): Promise<UseElginPaymentResInterface>;
}
