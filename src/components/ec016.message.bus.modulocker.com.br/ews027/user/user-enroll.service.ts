import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { AcceptableCodes, MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";
import {
    EnrollFindByPhoneReq,
    EnrollFindByPhoneResult,
    EnrollKindsReq,
    EnrollKindsResult,
    EnrollReq,
} from "./user-enroll.interface";

/** Timeout padrão das chamadas ao ews027 (ms). */
const ENROLL_BUS_TIMEOUT = 15000;

/**
 * @description Cliente de saída do enrollment público (Fase 5) para o ews027
 * (Delphi legado). A chave do MCM é o serialNumber. Todas as respostas do
 * ews027 vêm embrulhadas em MessageBusResponse { code, message?, payload? }.
 */
@Injectable()
export class BusDelphiUserEnrollService {

    constructor(
        @Inject(MessageBusClients.busEws027Client)
        private readonly client: ClientProxy
    ) { }

    /**
     * @description Cria um enrollment no legado (Delphi). Devolve a resposta
     * completa para o chamador decidir sucesso/retry pelo code.
     */
    async enroll(data: EnrollReq): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client.send<MessageBusResponse>(
                    { cmd: MessageBusServicesName.ews027_userEnroll },
                    data
                ).pipe(timeout(ENROLL_BUS_TIMEOUT)),
                { defaultValue: undefined }
            );

        } catch (error) {

            const errorMsg = 'Falha ao criar o enrollment no legado';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return { code: MessageBusResponseCode.Error, message: errorMsg };
        }
    }

    /**
     * @description Atualiza um enrollment no legado (Delphi).
     */
    async enrollUpdate(data: EnrollReq): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client.send<MessageBusResponse>(
                    { cmd: MessageBusServicesName.ews027_userEnrollUpdate },
                    data
                ).pipe(timeout(ENROLL_BUS_TIMEOUT)),
                { defaultValue: undefined }
            );

        } catch (error) {

            const errorMsg = 'Falha ao atualizar o enrollment no legado';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return { code: MessageBusResponseCode.Error, message: errorMsg };
        }
    }

    /**
     * @description Consulta se já existe vínculo do telefone no MCM legado.
     * Desembrulha o payload. Lança em falha de transporte ou code não aceitável
     * — a decisão de dedupe não pode ser inferida de uma consulta que falhou.
     */
    async findEnrollByPhone(data: EnrollFindByPhoneReq): Promise<EnrollFindByPhoneResult> {

        const response = await this.request<MessageBusResponse>(
            MessageBusServicesName.ews027_userEnrollFindByPhone,
            data,
            'Falha ao consultar enrollment por telefone no legado',
        );

        return response.payload as EnrollFindByPhoneResult;
    }

    /**
     * @description Consulta a árvore de tipos de unidade do MCM legado.
     * Desembrulha o payload. Lança em falha — sem tipos não há tela de enrollment.
     */
    async getEnrollKinds(data: EnrollKindsReq): Promise<EnrollKindsResult> {

        const response = await this.request<MessageBusResponse>(
            MessageBusServicesName.ews027_userEnrollKinds,
            data,
            'Falha ao consultar os tipos de unidade no legado',
        );

        return response.payload as EnrollKindsResult;
    }

    /**
     * @description Envia um comando e valida o code da resposta, lançando quando
     * a transação falha (transporte ou code não aceitável).
     */
    private async request<T extends MessageBusResponse>(cmd: string, data: any, errorMsg: string): Promise<T> {

        let response: T;
        try {
            response = await firstValueFrom(
                this.client.send<T>({ cmd }, data).pipe(timeout(ENROLL_BUS_TIMEOUT)),
                { defaultValue: undefined }
            );
        } catch (error) {
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }

        if (!response || !AcceptableCodes.includes(response.code)) {
            Logger.error(`${errorMsg} -> code=${response?.code} message=${response?.message}`);
            throw new Error(errorMsg);
        }

        return response;
    }
}
