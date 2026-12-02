import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { firstValueFrom, timeout } from "rxjs";
import { UseElginPaymentReqInterface } from "src/components/ec010.types.modulocker.com.br/self-storage/elgin-payment/use-elgin-payment-req.interface";
import { UseElginPaymentResInterface } from "src/components/ec010.types.modulocker.com.br/self-storage/elgin-payment/use-elgin-payment-res.interface";

@Injectable()
export class BusModulockerService {

    constructor(
        @Inject(MessageBusClients.busClient)
        private readonly client: ClientProxy
    ) { }

    async checkUseElginPayment(serialNumber: string): Promise<UseElginPaymentResInterface> {

        try {

            const req: UseElginPaymentReqInterface = {
                serialNumber: serialNumber
            };

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.useElginPaymentCheck },
                    req,
                ).pipe(timeout(10000))
            );

            return response;

        } catch (error) {

            Logger.error(`Falha ao buscar  -> ` + JSON.stringify(error, undefined, 2));
            return;
        }
    }
}