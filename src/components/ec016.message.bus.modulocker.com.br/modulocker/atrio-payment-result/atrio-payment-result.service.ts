import { Inject, Injectable, Logger } from "@nestjs/common";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { ClientProxy } from "@nestjs/microservices";
import { AtrioCallActionInterface } from "src/components/ec010.types.modulocker.com.br/atrio/call-action/call-action.interface";
import { firstValueFrom, timeout } from "rxjs";

@Injectable()
export class BusAtrioPaymentResultService {

    constructor(
        @Inject(MessageBusClients.busClient)
        private readonly client: ClientProxy
    ) { }

    async notify(data: AtrioCallActionInterface): Promise<any> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.atrioCallerPaymentResult },
                    data,
                ).pipe(timeout(10000))
            );

            return response;

        } catch (error) {

            Logger.error(`Falha ao notificar resultado do pagamento -> ` + JSON.stringify(data));
            return;
        }
    }
}