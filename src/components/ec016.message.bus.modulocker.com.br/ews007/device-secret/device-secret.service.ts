import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { IDeviceSecretCreate } from "src/components/ec010.types.modulocker.com.br/ews-007/device-secret/device-secret-create.interface";
import { firstValueFrom, timeout } from "rxjs";
import { IDeviceSecrets } from "src/components/ec010.types.modulocker.com.br/ews-007/device-secret/device-secrets.interface";

@Injectable()
export class BusDeviceSecretService {

    constructor(
        @Inject(MessageBusClients.busEws007Client)
        private readonly client: ClientProxy
    ) { }

    async create(data: IDeviceSecretCreate): Promise<IDeviceSecrets> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.deviceSecretCreate },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao criar secrets';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusDeviceSecretService');
            throw new Error(errorMsg);
        }
    }

    /** Devolve as chaves do serial, criando a linha ou reapontando o modulockerId quando preciso */
    async sync(data: IDeviceSecretCreate): Promise<IDeviceSecrets> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.deviceSecretSync },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao sincronizar secrets';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusDeviceSecretService');
            throw new Error(errorMsg);
        }
    }
}
