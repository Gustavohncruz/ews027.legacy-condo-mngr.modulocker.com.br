import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { WppPanelDoorOpenTokenReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-panel-door-open-token-request.interface";

/**
 * @description Cliente de saída para a mensagem que leva ao gestor o token de
 * abertura de box vazio pelo painel. Exposto pelo ews003 (notify) no
 * barramento wpp.
 */
@Injectable()
export class BusPanelDoorOpenTokenService {

    constructor(
        @Inject(MessageBusClients.busWppClient)
        private readonly client: ClientProxy
    ) {}

    /**
     * @description Solicita ao ews003 o envio do token ao gestor.
     * Retorna true quando a mensagem foi enfileirada com sucesso.
     */
    async sendPanelDoorOpenToken(data: WppPanelDoorOpenTokenReqInterface): Promise<boolean> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews003_panelDoorOpenToken },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            const errorMsg = 'Erro ao enviar o token de abertura de box no Whatsapp Service';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusPanelDoorOpenTokenService');
            throw new Error(errorMsg);
        }
    }
}
