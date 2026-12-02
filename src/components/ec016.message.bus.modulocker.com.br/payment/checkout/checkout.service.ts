import { Inject, Injectable, Logger } from "@nestjs/common";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { ClientProxy } from "@nestjs/microservices";
import { CheckoutRequestInterface } from "src/components/ec010.types.modulocker.com.br/payment-service/checkout/checkout-request.interface";
import { firstValueFrom, timeout } from "rxjs";
import { StoneSynchCheckoutInterface } from "src/components/ec010.types.modulocker.com.br/payment-service/stone/stone-synch-checkout.interface";

@Injectable()
export class BusCheckoutService {

    constructor(
        @Inject(MessageBusClients.busPaymentClient)
        private readonly client: ClientProxy
    ) { }

    async createCheckout(data: CheckoutRequestInterface): Promise<any> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.createCheckout },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao criar checkout';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusCheckoutService');
            throw new Error(errorMsg);
        }
    }

    async synchStoneCheckout(data: StoneSynchCheckoutInterface): Promise<any> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.synchStoneCheckout },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao sincronizar checkout Stone';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusCheckoutService');
            throw new Error(errorMsg);
        }
    }
}