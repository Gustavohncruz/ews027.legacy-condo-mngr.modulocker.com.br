import { Inject, Injectable, Logger } from "@nestjs/common";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MlSetConnStatusInterface } from "src/components/ec010.types.modulocker.com.br/ews026/conn-cache/ml-set-conn-status.interface";

@Injectable()
export class BusMlLegacyCacheService {

    constructor(
        @Inject(MessageBusClients.busEws026Client)
        private readonly client: ClientProxy
    ) { }

    async setCacheConnStatus(data: MlSetConnStatusInterface): Promise<any> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews026LegacyCacheSetConnStatus },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao definir Cache Status Conn';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusMlGroupService');
            throw new Error(errorMsg);
        }
    }
}