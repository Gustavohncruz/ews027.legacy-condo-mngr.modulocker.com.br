import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { ComplementDefaultInsertInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/complementDefault/complementDefault-insert.interface";
import { MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";
import { firstValueFrom, timeout } from "rxjs";

@Injectable()
export class BusComplementDefaultService {

    constructor(
        @Inject(MessageBusClients.busEws027Client)
        private readonly client: ClientProxy
    ) { }

    async upsertComplementDefault(data: ComplementDefaultInsertInterface): Promise<MessageBusResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_complementDefaultModulockerInsert },
                    data
                ).pipe(timeout(30000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao criar complementos default';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return {
                code: MessageBusResponseCode.Error,
                message: errorMsg
            };
        }
    }
}