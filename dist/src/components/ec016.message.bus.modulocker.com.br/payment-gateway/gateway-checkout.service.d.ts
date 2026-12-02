import { ClientProxy } from "@nestjs/microservices";
import { GatewayCreateCheckoutInterface } from "src/components/ec010.types.modulocker.com.br/payment-gateway/checkout/gateway-create-checkout.interface";
export declare class BusGatewayCheckoutService {
    private readonly client;
    constructor(client: ClientProxy);
    createCheckout(data: GatewayCreateCheckoutInterface): Promise<any>;
}
