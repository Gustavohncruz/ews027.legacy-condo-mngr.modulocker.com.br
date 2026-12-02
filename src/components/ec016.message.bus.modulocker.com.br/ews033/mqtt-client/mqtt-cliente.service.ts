import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { firstValueFrom, timeout } from "rxjs";
import { MqttUserCreateInterface } from "src/components/ec010.types.modulocker.com.br/ews033/mqtt-client/mqtt-user.interface";

@Injectable()
export class BusMqttClientService {

    constructor(
        @Inject(MessageBusClients.busEws033Client)
        private readonly client: ClientProxy
    ) { }

    async createUser(data: MqttUserCreateInterface): Promise<boolean> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews033MqttClientCreateUser },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao criar usuário no broker MQTT';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusMqttClientService');
            throw new Error(errorMsg);
        }
    }
}