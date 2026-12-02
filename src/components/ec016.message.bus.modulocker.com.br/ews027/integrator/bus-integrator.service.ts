import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { IUserInsertPayload } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-user-insert.interface";
import { ISearchPayload } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-mcm-search.interface";
import { IUserUpdatePayload } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-user-update.interface";
import { IUserSearchPayload } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-user-search.interface";
import { IUserToMcm } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-user-add-mcm.interface";
import { IUpdateUserToMcm } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-update-user-mcm.interface";
import { ITransactionIntegracao, ITransactionIntegracaoOffSet } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-search-qtd-transaction.interface";
import { ITransactionPending } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-transaction-pending";
import { IIntegratorUpdate } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-update.interface";

@Injectable()
export class Bus027IntegratorService {

    private readonly logger = new Logger(Bus027IntegratorService.name);

    constructor(
        @Inject(MessageBusClients.busEws027Client)
        private readonly client: ClientProxy
    ) { }

    async IntegratorUserInsert(data: IUserInsertPayload): Promise<MessageBusResponse> {
        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_integratorUserInsert },
                    data
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao criar usuário via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    async IntegratorUserUpdate(data: IUserUpdatePayload): Promise<MessageBusResponse> {
        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_integratorUserUpdate },
                    data
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao atualizar usuário via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    async IntegratorTransactionPending(data: ITransactionPending): Promise<MessageBusResponse> {
        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_integratorPendingTransaction },
                    data
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao atualizar transação pendente via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    async IntegratorTransactionDelete(data: ITransactionPending): Promise<MessageBusResponse> {
        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_integratorTransactionDelete },
                    data
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao excluir transação via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    async IntegratorUpdate(data: IIntegratorUpdate): Promise<MessageBusResponse> {
        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_integratorUpdate },
                    data
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao atualizar o integrador via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    async IntegratorUserQTD(typeSearch: number, search: string): Promise<MessageBusResponse> {
        try {

            const payload: ISearchPayload = { typeSearch, search };

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_integratorUserQTD },
                    payload
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao pesquisar a quantidade de usuários via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    async IntegratorUserSearch(typeSearch: number, search: string, offset: number, qtd: number): Promise<MessageBusResponse> {
        try {

            const payload: IUserSearchPayload = { search, typeSearch, offset, qtd };

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_integratorUserSearch },
                    payload
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao buscar usuário via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    async IntegratorUserDelete(uuid: string): Promise<MessageBusResponse> {
        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_integratorUserDelete },
                    uuid
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao excluir o usuário via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    async IntegratorDelete(uuid: string): Promise<MessageBusResponse> {
        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_integratorDelete },
                    uuid
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao excluir o integradorvia integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    async IntegratorAddUserToMCM(payload: IUserToMcm): Promise<MessageBusResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_integratorAddUserToMCM },
                    payload
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao vincular o Usuário ao MCM via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    async IntegratorUpdateUserToMCM(payload: IUpdateUserToMcm): Promise<MessageBusResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_integratorUpdateUserToMCM },
                    payload
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao atualizar vinculo do Usuário ao MCM via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    async IntegratorMCMSearch(typeSearch: number, search: string): Promise<MessageBusResponse> {
        try {

            const payload: ISearchPayload = { typeSearch, search };

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_integratorMCMSearch },
                    payload
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao buscar MCM via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    async IntegratorGetStatus(uuidMcm: string): Promise<MessageBusResponse> {
        try {


            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_integratorGetStatus },
                    uuidMcm
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao buscar Status do MCM via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    async IntegratorUserToMcmDelete(uuid: string): Promise<MessageBusResponse> {
        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_integratorUserToMcmDelete },
                    uuid
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao excluir vínculo do usuário ao MCM via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    async IntegratorTransactionQTD(body: string): Promise<MessageBusResponse> {

        try {

            const parsedBody = body ? JSON.parse(body) : {};

            const payload: ITransactionIntegracao = {
                ...parsedBody
            };

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_integratorTransactionQTD },
                    payload
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao buscar quantidade de Transações via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }


    async IntegratorTransactions(body: string, offset: number, limit: number): Promise<MessageBusResponse> {

        try {

            const parsedBody = body ? JSON.parse(body) : {};

            const payload: ITransactionIntegracaoOffSet = {
                ...parsedBody,
                OFFSET: offset,
                LIMIT: limit
            };

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_integratorTransaction },
                    payload
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao buscar Transações via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    async IntegradorTransactionRenew(transaction: string, message: string): Promise<MessageBusResponse> {

        try {

            const payload = {
            UUIDTRANSACAO: transaction,
            OBS: message
        }

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_integratorTransactionRenew },
                    payload
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao renovar a Transação via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

}
