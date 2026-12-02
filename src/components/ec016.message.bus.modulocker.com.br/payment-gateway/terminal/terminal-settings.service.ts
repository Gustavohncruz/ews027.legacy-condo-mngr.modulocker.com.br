import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { DeviceTEFSettingsInterface } from "src/components/ec010.types.modulocker.com.br/payment-gateway/device-settings/device-tef-settings.interface";
import { firstValueFrom, timeout } from "rxjs";

@Injectable()
export class BusTerminalSettingsService {

    constructor(
        @Inject(MessageBusClients.busEws036Client)
        private readonly client: ClientProxy
    ) { }

    async writeSettings(data: DeviceTEFSettingsInterface): Promise<any> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.gatewayTEFSettingsWrite },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao criar definir configurações';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusTerminalSettingsService');
            throw new Error(errorMsg);
        }
    }
}