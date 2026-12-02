import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { ChatSessionCreateRequest } from "./chat-session.interface";

/**
 * Client do cmd ews034_chatSessionCreate. Usado pelo ews003 para pedir a criação
 * da sessão de chat (resident-enroll) e obter o link. payload = ChatSessionCreateResult.
 */
@Injectable()
export class Bus034ChatSessionService {

    private readonly logger = new Logger(Bus034ChatSessionService.name);

    constructor(
        @Inject(MessageBusClients.busEws034Client)
        private readonly client: ClientProxy
    ) { }

    async createSession(data: ChatSessionCreateRequest): Promise<MessageBusResponse> {
        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews034_chatSessionCreate },
                    data
                ).pipe(timeout(20000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao criar sessão de chat (resident-enroll)';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
}
