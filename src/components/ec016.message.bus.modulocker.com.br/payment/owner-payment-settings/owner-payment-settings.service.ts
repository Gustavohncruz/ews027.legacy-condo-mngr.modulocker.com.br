import { Inject, Injectable, Logger } from "@nestjs/common";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { ClientProxy } from "@nestjs/microservices";
import { OwnerPaymentSettingsReqInterface } from "src/components/ec010.types.modulocker.com.br/self-storage/owner-payment-settings/owner-payment-settings-req.interface";
import { firstValueFrom, timeout } from "rxjs";
import { OwnerPaymentSettingsCheckInterface } from "src/components/ec010.types.modulocker.com.br/self-storage/owner-payment-settings/owner-payment-settings-check.interface";

@Injectable()
export class BusOwnerPaymentSettingsService {

    constructor(
        @Inject(MessageBusClients.busPaymentClient)
        private readonly client: ClientProxy
    ) { }

    async check(data: OwnerPaymentSettingsReqInterface): Promise<OwnerPaymentSettingsCheckInterface> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ownerPaymentSettingsCheck },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao verificar payment settings';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusOwnerPaymentSettingsService');
            throw new Error(errorMsg);
        }
    }
}