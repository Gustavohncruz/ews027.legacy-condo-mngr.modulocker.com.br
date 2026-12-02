import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { ModulockerUpsertReqInterface } from "src/components/ec010.types.modulocker.com.br/ews034/modulocker/modulocker-upsert-req.interface";

@Injectable()
export class Bus034ModulockerService {

    private readonly logger = new Logger(Bus034ModulockerService.name);

    constructor(
        @Inject(MessageBusClients.busEws034Client)
        private readonly client: ClientProxy
    ) { }

    async upsertModulocker(data: ModulockerUpsertReqInterface): Promise<MessageBusResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews034_modulockerUpsert },
                    data
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao criar/atualizar modulocker';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
}
