import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusResponseCode } from "../../message-bus-response.interface";
import { NotifMcmInsertInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/notifMcm/notifMcm-insert.interface";

@Injectable()
export class BusNotifMcmService {

    constructor(
        @Inject(MessageBusClients.busEws027Client)
        private readonly client: ClientProxy
    ) { }    
    
    async insertNotifMcm(notifMcm: NotifMcmInsertInterface) {
        
        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_notifMcmInsert },
                    notifMcm
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao criar o Evento do Modulocker';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return {
                code: MessageBusResponseCode.Error,
                message: errorMsg
            };
        }
    }
}