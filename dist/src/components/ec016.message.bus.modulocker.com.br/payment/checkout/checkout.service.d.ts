import { ClientProxy } from "@nestjs/microservices";
import { CheckoutRequestInterface } from "src/components/ec010.types.modulocker.com.br/payment-service/checkout/checkout-request.interface";
import { StoneSynchCheckoutInterface } from "src/components/ec010.types.modulocker.com.br/payment-service/stone/stone-synch-checkout.interface";
export declare class BusCheckoutService {
    private readonly client;
    constructor(client: ClientProxy);
    createCheckout(data: CheckoutRequestInterface): Promise<any>;
    synchStoneCheckout(data: StoneSynchCheckoutInterface): Promise<any>;
}
