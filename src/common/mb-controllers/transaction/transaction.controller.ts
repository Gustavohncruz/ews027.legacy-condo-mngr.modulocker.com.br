import { MessageBusServicesName } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-services";
import { MessagePattern } from "@nestjs/microservices";
import { Controller, Logger } from "@nestjs/common";
import { MessageBusResponse, MessageBusResponseCode } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";
import { TransactionService } from "src/common/services/delphi/transaction/transaction.service";
import { TransactionInsertInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/transaction-insert.interface";
import { TransactionUpdateInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/transaction-update.interface";
import { TransactionResponseInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/transaction-response.interface";
import { TransactionIsFinishedRequestInterface, TransactionIsFinishedBusResponseInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/transaction-finished.interface";
@Controller()
export class BusTransactionController {

    constructor(
        private readonly transactionService: TransactionService,
    ) { }
        
    @MessagePattern({ cmd: MessageBusServicesName.ews027_transactionInsert })
    async insertTransaction(data: TransactionInsertInterface): Promise<TransactionResponseInterface> {
        Logger.debug(`Insert Transaction Payload -> ${JSON.stringify(data)}`);
        
        let response: TransactionResponseInterface = {
            code: MessageBusResponseCode.Ok,
            message: "Transação criada com sucesso"
        };

        try {

            const transaction = await this.transactionService.insertTransaction(data);
            response.payload = transaction;

            Logger.debug(`Insert Transaction Response -> ${JSON.stringify(response)}`);
                               
            return response;

        } catch (error: any) {
            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            Logger.error(`Insert Transaction Error -> ${errorMessage}`);

            response.code = MessageBusResponseCode.Error;
            response.message = 'Falha ao criar Transação'
            return response;
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_transactionUpdate })
    async updateTransaction(data: TransactionUpdateInterface): Promise<MessageBusResponse> {
        Logger.debug(`Update Transaction Payload -> ${JSON.stringify(data)}`);
        
        let response: MessageBusResponse = {
            code: MessageBusResponseCode.Ok,
            message: "Transação atualizada com sucesso"
        };

        try {

            
            const transaction = await this.transactionService.updateTransaction(data);
            response.payload = transaction;

            Logger.debug(`Update Transaction Response -> ${JSON.stringify(response)}`);
            return response;

        } catch (error) {

            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            Logger.error(`Update Transaction Error -> ${errorMessage}`);

            response.code = MessageBusResponseCode.Error;
            response.message = 'Falha ao editar Transação'
            Logger.debug('Update transaction erro -> ' + JSON.stringify(response, undefined, 2));
            return response;
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_transactionIsFinished })
    async isTransactionFinished(data: TransactionIsFinishedRequestInterface): Promise<TransactionIsFinishedBusResponseInterface> {
        Logger.debug(`Is Transaction Finished Payload -> ${JSON.stringify(data)}`);

        let response: TransactionIsFinishedBusResponseInterface = {
            code: MessageBusResponseCode.Ok,
            message: "Consulta realizada com sucesso"
        };

        try {

            const isFinished = await this.transactionService.isTransactionFinished(data.transactionId);
            response.payload = { isFinished };

            Logger.debug(`Is Transaction Finished Response -> ${JSON.stringify(response)}`);
            return response;

        } catch (error: any) {

            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            Logger.error(`Is Transaction Finished Error -> ${errorMessage}`);

            response.code = MessageBusResponseCode.Error;
            response.message = 'Falha ao consultar Transação';
            return response;
        }
    }
}