import { Inject, Injectable, Logger } from "@nestjs/common";
import { MessageBusClients, MessageBusServicesName } from "../message-bus-services";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { GatewayCreateCheckoutInterface } from "src/components/ec010.types.modulocker.com.br/payment-gateway/checkout/gateway-create-checkout.interface";

@Injectable()
export class BusGatewayCheckoutService {

    constructor(
        @Inject(MessageBusClients.busEws036Client)
        private readonly client: ClientProxy
    ) {}

    async createCheckout(data: GatewayCreateCheckoutInterface): Promise<any> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.gatewayCreateCheckout },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao criar checkout';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusGatewayCheckoutService');
            throw new Error(errorMsg);
        }
    }
}