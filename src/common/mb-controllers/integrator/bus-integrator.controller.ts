import { Controller } from "@nestjs/common";
import { MessagePattern } from "@nestjs/microservices";
import { MessageBusResponse, MessageBusResponseCode } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";
import { MessageBusServicesName } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-services";
import { IUserInsertPayload } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-user-insert.interface";
import { IntegratorService } from "src/common/services/delphi/integrator/integrator.service";
import { ISearchPayload } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-mcm-search.interface";
import { IUserUpdatePayload } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-user-update.interface";
import { IUserSearchPayload } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-user-search.interface";
import { IUserToMcm } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-user-add-mcm.interface";
import { IUpdateUserToMcm } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-update-user-mcm.interface";
import { ITransactionIntegracao, ITransactionIntegracaoOffSet } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-search-qtd-transaction.interface";
import { IIntegracaoTransactionRenew } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-transaction-renew.interface";
import { ITransactionPending } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-transaction-pending";
import { IIntegratorUpdate } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-update.interface";

@Controller()
export class BusIntegratorController {

    constructor(
        private readonly service: IntegratorService,
    ) { }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_integratorUserInsert })
    async IntegratorUserInsert(data: IUserInsertPayload): Promise<MessageBusResponse> {

        try {

            const users = await this.service.IntegratorUserInsert(data);

            return {
                code: MessageBusResponseCode.Ok,
                message: 'Usuários integrados com sucesso',
                payload: users,
            };

        } catch (error) {
            return {
                code: MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao integrar os usuários',
            };
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_integratorUserUpdate })
    async IntegratorUserUpdate(data: IUserUpdatePayload): Promise<MessageBusResponse> {

        try {

            const users = await this.service.IntegratorUserUpdate(data);

            return {
                code: MessageBusResponseCode.Ok,
                message: 'Usuários atualizados com sucesso',
                payload: users,
            };

        } catch (error) {
            return {
                code: MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao integrar os usuários',
            };
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_integratorPendingTransaction })
    async IntegratorTransactionPending(payload: ITransactionPending): Promise<MessageBusResponse> {

        try {

            const transaction = await this.service.IntegratorTransactionPending(payload);

            return {
                code: MessageBusResponseCode.Ok,
                message: 'Transação pendente atualizada com sucesso',
                payload: transaction,
            };

        } catch (error) {
            return {
                code: MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao atualizar transação pendente',
            };
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_integratorTransactionDelete })
    async IntegratorTransactionDelete(payload: ITransactionPending): Promise<MessageBusResponse> {

        try {

            const transaction = await this.service.IntegratorTransactionDelete(payload);

            return {
                code: MessageBusResponseCode.Ok,
                message: 'Transação excluida com sucesso',
                payload: transaction,
            };

        } catch (error) {
            return {
                code: MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao excluir transação',
            };
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_integratorUpdate })
    async IntegratorUpdate(payload: IIntegratorUpdate[]): Promise<MessageBusResponse> {

        try {

            const transaction = await this.service.IntegratorUpdate(payload);

            return {
                code: MessageBusResponseCode.Ok,
                message: 'Integrador atualizado com sucesso',
                payload: transaction,
            };

        } catch (error) {
            return {
                code: MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao atualizar o integrador',
            };
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_integratorUserQTD })
    async IntegratorUserQTD(payload: ISearchPayload): Promise<MessageBusResponse> {

        try {

            const users = await this.service.IntegratorUserQTD(payload);

            return {
                code: MessageBusResponseCode.Ok,
                message: 'Consulta quantidade dos Usuários realizada com sucesso',
                payload: users,
            };

        } catch (error) {
            return {
                code: MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao consultar quantidade de usuários via integrador',
            };
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_integratorUserSearch })
    async IntegratorUserSearch(payload: IUserSearchPayload): Promise<MessageBusResponse> {

        try {
            const users = await this.service.IntegratorUserSearch(payload);

            return {
                code: MessageBusResponseCode.Ok,
                message: 'Consulta os Usuários realizada com sucesso',
                payload: users,
            };

        } catch (error) {
            return {
                code: MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao consulta os Usuários via integrador',
            };
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_integratorUserDelete })
    async IntegratorUserDelete(uuid: string): Promise<MessageBusResponse> {

        try {
            const users = await this.service.IntegratorUserDelete(uuid);

            return {
                code: MessageBusResponseCode.Ok,
                message: 'Usuário excluído realizada com sucesso',
                payload: users,
            };

        } catch (error) {
            return {
                code: MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao excluir o Usuário via integrador',
            };
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_integratorDelete })
    async IntegratorDelete(uuid: string): Promise<MessageBusResponse> {

        try {
            const users = await this.service.IntegratorDelete(uuid);

            return {
                code: MessageBusResponseCode.Ok,
                message: 'Integrador excluído com sucesso',
                payload: users,
            };

        } catch (error) {
            return {
                code: MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao excluir o INtegrador via integrador',
            };
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_integratorAddUserToMCM })
    async IntegratorAddUserToMCM(payload: IUserToMcm): Promise<MessageBusResponse> {

        try {
            const users = await this.service.IntegratorAddUserToMCM(payload);

            return {
                code: MessageBusResponseCode.Created,
                message: 'Vinculo do Usuário ao Mcm realizado com sucesso',
                payload: users,
            };

        } catch (error) {
            return {
                code: MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao vincular o Usuário ao Mcm via integrador',
            };
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_integratorUpdateUserToMCM })
    async IntegratorUpdateUserToMCM(payload: IUpdateUserToMcm): Promise<MessageBusResponse> {

        try {
            const users = await this.service.IntegratorUpdateUserToMCM(payload);

            return {
                code: MessageBusResponseCode.Ok,
                message: 'Vinculo do Usuário ao Mcm atualizado com sucesso',
                payload: users,
            };

        } catch (error) {
            return {
                code: MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao atualizar vincular do Usuário ao Mcm via integrador',
            };
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_integratorMCMSearch })
    async IntegratorMCMSearch(payload: ISearchPayload): Promise<MessageBusResponse> {

        try {

            const users = await this.service.IntegratorMCMSearch(payload);

            return {
                code: MessageBusResponseCode.Ok,
                message: 'Consulta dos Condomínios realizada com sucesso',
                payload: users,
            };

        } catch (error) {
            return {
                code: MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao consulta os Condomínios via integrador',
            };
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_integratorGetStatus })
    async IntegratorGetStatus(uuidMcm: string): Promise<MessageBusResponse> {

        try {

            const users = await this.service.IntegratorGetStatus(uuidMcm);

            return {
                code: MessageBusResponseCode.Ok,
                message: 'Consulta dos Condomínios realizada com sucesso',
                payload: users,
            };

        } catch (error) {
            return {
                code: MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao consulta os Condomínios via integrador',
            };
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_integratorUserToMcmDelete })
    async IntegratorUserToMcmDelete(uuid: string): Promise<MessageBusResponse> {

        try {
            const users = await this.service.IntegratorUserToMcmDelete(uuid);

            return {
                code: MessageBusResponseCode.Ok,
                message: 'Vínculo do Usuário com o MCM excluído com sucesso',
                payload: users,
            };

        } catch (error) {
            return {
                code: MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao excluir o Vínculo do Usuário com o MCM via integrador',
            };
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_integratorTransactionQTD })
    async IntegratorTransactionQTD(payload: ITransactionIntegracao): Promise<MessageBusResponse> {

        try {
            const users = await this.service.IntegratorTransactionQTD(payload);

            return {
                code: MessageBusResponseCode.Ok,
                message: 'Consulta QTD de Transações com sucesso',
                payload: users,
            };

        } catch (error) {
            return {
                code: MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao consultar QTD de Transações via integrador',
            };
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_integratorTransaction })
    async IntegratorTransactions(payload: ITransactionIntegracaoOffSet): Promise<MessageBusResponse> {

        try {
            const users = await this.service.IntegradorTransactions(payload);

            return {
                code: MessageBusResponseCode.Ok,
                message: 'Consulta Transações com sucesso',
                payload: users,
            };

        } catch (error) {
            return {
                code: MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao consultar Transações via integrador',
            };
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_integratorTransactionRenew })
    async IntegratorTransactionRenew(payload: IIntegracaoTransactionRenew): Promise<MessageBusResponse> {

        try {
            const users = await this.service.IntegradorTransactionRenew(payload);

            return {
                code: MessageBusResponseCode.Ok,
                message: 'Transação Renovada com sucesso',
                payload: users,
            };

        } catch (error: any) {
        // Extrai a mensagem de erro
        let errorMessage = 'Erro ao renovar a Transação via integrador';
        if (error?.response?.message) {
            errorMessage = Array.isArray(error.response.message)
                ? error.response.message.join(', ')
                : error.response.message;
        } else if (error instanceof Error) {
            errorMessage = error.message;
        }

        // Extrai o status code do erro
        const errorCode = error?.status || error?.response?.statusCode || MessageBusResponseCode.Error;

        return {
            code: errorCode,
            message: errorMessage,
            payload: error?.response || null,
        };
    }
    }
}
