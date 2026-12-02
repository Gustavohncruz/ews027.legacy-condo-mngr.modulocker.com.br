import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponse } from "../../message-bus-response.interface";
import {
    EnrollTicketLookupRequest,
    EnrollTicketRequest,
} from "./enroll-ticket.interface";

/**
 * O QRCode de cadastro do morador, do lado da plataforma nova.
 *
 * Devolve a resposta do barramento **inteira**, e nao so o payload: quem chama
 * precisa distinguir "esse modulocker nao e meu" (NotFound, que manda perguntar
 * ao ews027) de "o ews034 falhou". Colapsar os dois em `null` faria o
 * chamador servir QRCode legado para condominio ja migrado.
 */
@Injectable()
export class Bus034EnrollTicketService {

    private readonly logger = new Logger(Bus034EnrollTicketService.name);

    private static readonly timeoutMs: number = 15_000;

    constructor(
        @Inject(MessageBusClients.busEws034Client)
        private readonly client: ClientProxy,
    ) { }

    /** O ticket que o modulocker exibe. */
    async getTicket(serialNumber: string): Promise<MessageBusResponse> {

        const request: EnrollTicketRequest = { serialNumber };

        return this.send(MessageBusServicesName.ews034_modulockerEnrollTicket, request,
            'Falha ao buscar o ticket de cadastro no ews034');
    }

    /** O caminho de volta: de qual modulocker e este ticket. */
    async findModulocker(ticket: string): Promise<MessageBusResponse> {

        const request: EnrollTicketLookupRequest = { ticket };

        return this.send(MessageBusServicesName.ews034_modulockerFromEnrollTicket, request,
            'Falha ao resolver o ticket de cadastro no ews034');
    }

    private async send(cmd: string, payload: unknown, errorMsg: string): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client.send({ cmd }, payload)
                    .pipe(timeout(Bus034EnrollTicketService.timeoutMs))
            );

        } catch (error) {

            this.logger.error(`${errorMsg} -> ${error?.message ?? JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
}
