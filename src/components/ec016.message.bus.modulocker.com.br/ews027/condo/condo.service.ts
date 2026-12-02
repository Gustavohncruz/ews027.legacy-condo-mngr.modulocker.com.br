import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";
import { CreateDelphiCondoInterface, UpdateDelphiCondoInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi-condo/create-delphi-condo.interface";

@Injectable()
export class BusCondoService {

    constructor(
        @Inject(MessageBusClients.busEws027Client)
        private readonly client: ClientProxy
    ) { }

    async createCondo(data: CreateDelphiCondoInterface): Promise<MessageBusResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_condoCreate },
                    data
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao criar condomínio';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return {
                code: MessageBusResponseCode.Error,
                message: errorMsg
            };
        }
    }

    async deleteCondo(data: string): Promise<MessageBusResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_condoDelete },
                    data
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao deletar o condomínio';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return {
                code: MessageBusResponseCode.Error,
                message: errorMsg
            };
        }
    }

    async updateCondo(data: UpdateDelphiCondoInterface): Promise<MessageBusResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_condoUpdate },
                    data
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao atualizar o condomínio';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return {
                code: MessageBusResponseCode.Error,
                message: errorMsg
            };
        }
    }

    async importCondo(uuidInstall: string): Promise<MessageBusResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_condoImport },
                    uuidInstall
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao importar o condomínio';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return {
                code: MessageBusResponseCode.Error,
                message: errorMsg
            };
        }
    }
    
}