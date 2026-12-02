import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { AppQrCodeResolveRequest } from "./qrcode.interface";

/**
 * O QRCode de cadastro do morador, do lado legado.
 *
 * Devolve a resposta do barramento **inteira**, e nao so o payload: quem chama
 * precisa distinguir "esse QRCode nao e meu" (`NotFound`, que manda perguntar a
 * outra plataforma) de "o ews027 falhou". Colapsar os dois em `null` faria o
 * chamador desistir de um cadastro que so precisava da outra fonte.
 */
@Injectable()
export class BusDelphiAppQrCodeService {

    private readonly logger = new Logger(BusDelphiAppQrCodeService.name);

    private static readonly timeoutMs: number = 15_000;

    constructor(
        @Inject(MessageBusClients.busEws027Client)
        private readonly client: ClientProxy,
    ) { }

    /** De qual modulocker e este QRCode. */
    async resolve(ticket: string): Promise<MessageBusResponse> {

        const request: AppQrCodeResolveRequest = { ticket };

        return this.send(MessageBusServicesName.ews027_appQrCodeResolve, request,
            'Falha ao resolver o QRCode de cadastro no ews027');
    }

    private async send(cmd: string, payload: unknown, errorMsg: string): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client.send({ cmd }, payload)
                    .pipe(timeout(BusDelphiAppQrCodeService.timeoutMs))
            );

        } catch (error) {

            this.logger.error(`${errorMsg} -> ${error?.message ?? JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
}
