import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { SetElginPaymentUseInterface } from "src/components/ec010.types.modulocker.com.br/self-storage/elgin-payment/set-elgin-payment-req.interface";
import { firstValueFrom, timeout } from "rxjs";

@Injectable()
export class BusSSModulockerService {

    constructor(
        @Inject(MessageBusClients.busSelfStorageClient)
        private readonly client: ClientProxy
    ) { }

    async setElginPaymentSettings(data: SetElginPaymentUseInterface): Promise<any> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ssSetElginUse },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha definir elgin payment';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusOperationService');
            throw new Error(errorMsg);
        }
    }
}