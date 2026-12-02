import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusResponse } from "../../message-bus-response.interface";

@Injectable()
export class Bus034CondoService {

    private readonly logger = new Logger(Bus034CondoService.name);

    constructor(
        @Inject(MessageBusClients.busEws034Client)
        private readonly client: ClientProxy
    ) { }

    /**
     * Busca um condomínio pelo número de série do modulocker
     * Seu retorno dentro do payload é a interface CondoInterface -> ec010/ews034/condo/
     * @param serialNumber 
     * @returns 
     */
    async getCondo(serialNumber: string): Promise<MessageBusResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews034_condoGet },
                    { serialNumber: serialNumber }
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao buscar condomínio';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    /**
     * Lista os condomínios com renovação automática de encomendas vencidas habilitada
     * Seu retorno dentro do payload é a interface CondoAutoRenewInterface[] -> ec010/ews034/condo/
     * @returns
     */
    async listAutoRenew(): Promise<MessageBusResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews034_condoAutoRenewList },
                    {}
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao listar condomínios com renovação automática';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
}
