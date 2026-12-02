import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { WppEnrollSessionLinkReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-enroll-session-link-request.interface";

/**
 * @description Cliente de saída para a mensagem que entrega o link da sessão de
 * cadastro de destinatário (resident-enroll) criada pelo operador. Exposto pelo
 * ews003 (notify) no barramento wpp.
 */
@Injectable()
export class BusEnrollSessionLinkService {

    constructor(
        @Inject(MessageBusClients.busWppClient)
        private readonly client: ClientProxy
    ) {}

    /**
     * @description Solicita ao ews003 o envio do link da sessão de cadastro.
     * Retorna true quando a mensagem foi enfileirada com sucesso.
     */
    async sendEnrollSessionLink(data: WppEnrollSessionLinkReqInterface): Promise<boolean> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews003_enrollSessionLink },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            const errorMsg = 'Erro ao enviar o link da sessão de cadastro no Whatsapp Service';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEnrollSessionLinkService');
            throw new Error(errorMsg);
        }
    }
}
