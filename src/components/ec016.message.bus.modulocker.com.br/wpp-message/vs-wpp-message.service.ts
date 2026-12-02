import { Inject, Injectable, Logger } from "@nestjs/common";
import { MessageBusClients, MessageBusServicesName } from "../message-bus-services";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { WppVSInviteRequestInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/volt-station/wpp-invite-request.interface";

@Injectable()
export class BusVsWppMessageService {

    private readonly logger = new Logger(BusVsWppMessageService.name);
    
    constructor(
        @Inject(MessageBusClients.busWppClient)
        private readonly client: ClientProxy
    ) {}

    async sendVsManagerInvite(data: WppVSInviteRequestInterface): Promise<boolean> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.vsManagerInvite },
                    data
                ).pipe(timeout(15000))
            );

            return response;
            
        } catch (error) {
            
            let errorMsg = 'Erro ao criar mensagem no Whatsapp Service';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
}