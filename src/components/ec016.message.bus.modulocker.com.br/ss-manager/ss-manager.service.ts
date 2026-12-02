import { Inject, Injectable, Logger } from "@nestjs/common";
import { MessageBusClients, MessageBusServicesName } from "../message-bus-services";
import { ClientProxy } from "@nestjs/microservices";
import { SSManagerInfoInterface } from "src/components/ec010.types.modulocker.com.br/self-storage/manager/manager-info-response.interface";
import { defaultIfEmpty, firstValueFrom, timeout } from "rxjs";

@Injectable()
export class BusSSManagerSerivce {

    constructor(
        @Inject(MessageBusClients.busUserClient)
        private readonly client: ClientProxy
    ) { }

    async getManagerByOwner(ownerId: string): Promise<SSManagerInfoInterface[]> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ssManagersByOwner },
                    ownerId
                ).pipe(
                    timeout(15000),
                    defaultIfEmpty(undefined)
                )
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao buscar admins';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusSSManagerSerivce');
            throw new Error(errorMsg);
        }
    }
}