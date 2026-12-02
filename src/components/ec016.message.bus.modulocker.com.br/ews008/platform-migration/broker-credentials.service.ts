import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import {
    BrokerCredentialsGetRequestInterface,
    BrokerCredentialsGetResponseInterface,
} from "./types/broker-credentials.interface";

/**
 * @description Obtem do ews008 as credenciais de broker e a existencia de um
 * device pelo serial. Consumido pelo ews023 (M04) para montar o payload do
 * comando de migracao de plataforma.
 */
@Injectable()
export class BusDeviceBrokerCredentialsService {

    private readonly logger = new Logger(BusDeviceBrokerCredentialsService.name);

    constructor(
        @Inject(MessageBusClients.busEws008Client)
        private readonly client: ClientProxy,
    ) { }

    async get(data: BrokerCredentialsGetRequestInterface): Promise<BrokerCredentialsGetResponseInterface> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews008_deviceBrokerCredentialsGet },
                    data
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response ?? { exists: false };

        } catch (error) {

            const errorMsg = 'Falha ao ler credenciais de broker do device no ews008';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
}
