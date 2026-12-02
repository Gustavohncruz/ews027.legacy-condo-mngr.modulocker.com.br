import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { WppResidentTermsAcceptReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-resident-terms-accept-request.interface";

/**
 * @description Cliente de saída para a mensagem que convida o morador a
 * confirmar o pré-cadastro feito pelo síndico. Exposto pelo ews003 (notify) no
 * barramento wpp.
 */
@Injectable()
export class BusResidentTermsAcceptService {

    constructor(
        @Inject(MessageBusClients.busWppClient)
        private readonly client: ClientProxy
    ) {}

    /**
     * @description Solicita ao ews003 o envio do link de aceite dos termos.
     * Retorna true quando a mensagem foi enfileirada com sucesso.
     */
    async sendResidentTermsAccept(data: WppResidentTermsAcceptReqInterface): Promise<boolean> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews003_residentTermsAccept },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            const errorMsg = 'Erro ao enviar o link de aceite dos termos no Whatsapp Service';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusResidentTermsAcceptService');
            throw new Error(errorMsg);
        }
    }
}
