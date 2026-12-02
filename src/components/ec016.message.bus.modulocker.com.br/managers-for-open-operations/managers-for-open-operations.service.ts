import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../message-bus-services";
import { ManagerForOpenOperationsInterface } from "src/components/ec010.types.modulocker.com.br/user/managers-for-open-operations.interface";

/**
 * @description Cliente do ews002 para a lista de gestores que podem autorizar
 * uma abertura de box pelo painel.
 */
@Injectable()
export class BusManagersForOpenOperationsService {

    constructor(
        @Inject(MessageBusClients.busUserClient)
        private readonly client: ClientProxy
    ) { }

    async list(): Promise<ManagerForOpenOperationsInterface[]> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews002_managersForOpenOperations },
                    {}
                ).pipe(timeout(10000))
            );

            return response ?? [];

        } catch (error) {

            const errorMsg = 'Falha ao consultar os gestores para abertura de box';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusManagersForOpenOperationsService');
            throw new Error(errorMsg);
        }
    }
}
