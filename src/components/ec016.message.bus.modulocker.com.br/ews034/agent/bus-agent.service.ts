import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusResponse } from "../../message-bus-response.interface";

@Injectable()
export class Bus034AgentService {

    private readonly logger = new Logger(Bus034AgentService.name);

    constructor(
        @Inject(MessageBusClients.busEws034Client)
        private readonly client: ClientProxy
    ) { }

    /**
     * Busca os condomínios que o usuário administra (gestor de condomínio)
     * Payload de sucesso: { condoIds: string[] }
     *
     * Lista vazia é resposta legítima: code Ok com condoIds igual a []
     * significa "gestor sem condomínio vinculado", e não erro.
     * @param userId
     * @returns
     */
    async getAgentCondos(userId: string): Promise<MessageBusResponse> {

        try {

            // Timeout de 5000ms (e não os 40000ms usados nos demais serviços deste
            // componente) porque esta chamada roda dentro do caminho crítico do login:
            // por decisão de arquitetura, falha aqui derruba o login. Ou seja, este
            // número é literalmente quanto tempo o gestor espera antes de levar erro
            // ao entrar no sistema — 40s seria inaceitável.
            //
            // Sem retry pelo mesmo motivo: como a falha derruba o login, uma segunda
            // tentativa apenas dobra o pior caso (~10s) e adia o mesmo erro.
            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews034_agentCondos },
                    { userId: userId }
                ).pipe(timeout(5000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao buscar condomínios do gestor';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
}
