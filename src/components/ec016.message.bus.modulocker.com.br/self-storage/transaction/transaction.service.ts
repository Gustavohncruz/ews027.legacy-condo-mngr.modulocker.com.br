import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { SSTransactionExtraTaxReqInterface, SSTransactionNewPeriodReqInterface, SSTransactionReqInterface } from "src/components/ec010.types.modulocker.com.br/self-storage/transaction/ss-transaction-request.interface";
import { defaultIfEmpty, firstValueFrom, timeout } from "rxjs";
import { SSTransactionStepInterface } from "src/components/ec010.types.modulocker.com.br/self-storage/transaction-steps/ss-transaction-step.interface";
import { SSTransactionPurgeReqInterface } from "src/components/ec010.types.modulocker.com.br/self-storage/transaction/purge-transaction-request.interface";

@Injectable()
export class BusSSTransactionService {

    constructor(
        @Inject(MessageBusClients.busSelfStorageClient)
        private readonly client: ClientProxy
    ) { }

    async create(data: SSTransactionReqInterface): Promise<any> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ssTransaction },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha transactionCreate';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusSSTransactionService');
            throw new Error(errorMsg);
        }
    }

    async transactionStep(data: SSTransactionStepInterface): Promise<any> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ssTransactionStep },
                    data
                ).pipe(
                    timeout(15000),
                    defaultIfEmpty({})
                )
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha transactionStep';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusSSTransactionService');
            throw new Error(errorMsg);
        }
    }

    async addNewPeriod(data: SSTransactionNewPeriodReqInterface): Promise<any> {
        
        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ssTransactionNewPeriod },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha transactionNewPeriod';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusSSTransactionService');
            throw new Error(errorMsg);
        }
    }

    async transactionExtraTax(data: SSTransactionExtraTaxReqInterface): Promise<any> {
        
        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ssTransactionExtraTax },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha transactionExtraTax';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusSSTransactionService');
            throw new Error(errorMsg);
        }
    }

    async purge(data: SSTransactionPurgeReqInterface): Promise<any> {
        
        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ssTransactionPurge },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha transactionPurge';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusSSTransactionService');
            throw new Error(errorMsg);
        }
    }
}