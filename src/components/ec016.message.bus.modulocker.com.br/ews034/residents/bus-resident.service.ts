import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { ResidentCreateReqInterface } from "src/components/ec010.types.modulocker.com.br/ews034/resident/resident-create-req.interface";
import { ResidentUpdateReqInterface } from "src/components/ec010.types.modulocker.com.br/ews034/resident/resident-update-req.interface";
import { ResidentAccountByPhoneRequest } from "./resident-account.interface";

@Injectable()
export class Bus034ResidentService {

    private readonly logger = new Logger(Bus034ResidentService.name);

    constructor(
        @Inject(MessageBusClients.busEws034Client)
        private readonly client: ClientProxy
    ) { }

    async createReseident(data: ResidentCreateReqInterface): Promise<MessageBusResponse> {
        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews034_residentCreate },
                    data
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao criar residente';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    async updateReseident(data: ResidentUpdateReqInterface): Promise<MessageBusResponse> {
        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews034_residentUpdate },
                    data
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao criar residente';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    /**
     * Busca o Morador pelo id e serialNumber
     * Payload interface -> ResidentInterface -> ec010/ews034/
     * @param id 
     * @param serialNumber 
     * @returns 
     */
    async getResident(id: string, serialNumber: string): Promise<MessageBusResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews034_residentGet },
                    { id, serialNumber }
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao buscar residente';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    /**
     * A conta do telefone na plataforma nova.
     *
     * `NotFound` quando o telefone nao tem conta aqui. Payload ->
     * `ResidentAccountByPhoneResult`.
     *
     * O prazo e curto porque quem pergunta esta no meio de uma requisicao e
     * tem para onde cair: sem resposta, vale a regra do legado.
     */
    async accountByPhone(request: ResidentAccountByPhoneRequest): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews034_residentAccountByPhone },
                    request
                ).pipe(timeout(5000))
            );

        } catch (error) {

            let errorMsg = 'Falha ao buscar a conta do telefone';
            this.logger.error(`${errorMsg} -> ${error?.message ?? JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
}
