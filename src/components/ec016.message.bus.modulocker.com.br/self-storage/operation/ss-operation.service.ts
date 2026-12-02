import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { OperationModulockerInterface } from "src/components/ec010.types.modulocker.com.br/self-storage/operation/operation-moduloker.interface";
import { firstValueFrom, timeout } from "rxjs";
import { OperationReqInterface } from "src/components/ec010.types.modulocker.com.br/self-storage/operation/operation-request.interface";

@Injectable()
export class BusOperationService {

    constructor(
        @Inject(MessageBusClients.busSelfStorageClient)
        private readonly client: ClientProxy
    ) { }

    async getOperation(data: OperationReqInterface): Promise<OperationModulockerInterface> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ssGetOperation },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao buscar operação';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusOperationService');
            throw new Error(errorMsg);
        }
    }
}