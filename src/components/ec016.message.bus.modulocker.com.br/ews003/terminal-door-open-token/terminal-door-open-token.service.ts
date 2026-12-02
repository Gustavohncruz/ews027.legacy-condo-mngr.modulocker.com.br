import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { WppTerminalDoorOpenTokenReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-terminal-door-open-token-request.interface";

/**
 * @description Cliente de saída para a mensagem que leva ao gestor o token da
 * janela de abertura de boxes pelo terminal (open-box). Exposto pelo ews003
 * (notify) no barramento wpp.
 */
@Injectable()
export class BusTerminalDoorOpenTokenService {

    constructor(
        @Inject(MessageBusClients.busWppClient)
        private readonly client: ClientProxy
    ) {}

    /**
     * @description Solicita ao ews003 o envio do token ao gestor.
     * Retorna true quando a mensagem foi enfileirada com sucesso.
     */
    async sendTerminalDoorOpenToken(data: WppTerminalDoorOpenTokenReqInterface): Promise<boolean> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews003_terminalDoorOpenToken },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            const errorMsg = 'Erro ao enviar o token da janela de abertura de boxes no Whatsapp Service';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusTerminalDoorOpenTokenService');
            throw new Error(errorMsg);
        }
    }
}
