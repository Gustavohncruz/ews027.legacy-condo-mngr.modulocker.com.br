import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";
import { CreateDelphiCondoInterface, UpdateDelphiCondoInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi-condo/create-delphi-condo.interface";
import { UpdateModulockerInterface } from "src/components/ec010.types.modulocker.com.br/modulocker/update-modulocker.interface";
import { CreateModulockerInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/modulocker/createModulocker.interface";

@Injectable()
export class BusDelphiModulockerService {

    constructor(
        @Inject(MessageBusClients.busEws027Client)
        private readonly client: ClientProxy
    ) { }

    async createModulocker(data: CreateModulockerInterface): Promise<MessageBusResponse> {
        
        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_modulockerCreate },
                    data
                ).pipe(timeout(30000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao criar o Modulocker';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return {
                code: MessageBusResponseCode.Error,
                message: errorMsg
            };
        }
    }

    async deleteModulocker(data: string): Promise<MessageBusResponse> {
        
        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_modulockerDelete },
                    data
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao deletar o Modulocker';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return {
                code: MessageBusResponseCode.Error,
                message: errorMsg
            };
        }
    }

    async updateModulocker(data: UpdateModulockerInterface): Promise<MessageBusResponse> {
        
        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_modulockerUpdate },
                    data
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao atualizar o Modulocker';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return {
                code: MessageBusResponseCode.Error,
                message: errorMsg
            };
        }
    }

    async processKeepAlive(snMcm: string): Promise<MessageBusResponse> {
        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_modulockerKeepAlive },
                    snMcm
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha no KeepAlive do Modulocker';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return {
                code: MessageBusResponseCode.Error,
                message: errorMsg
            };
        }
    }

    async importModulockerCondo(uuidInstall: string): Promise<MessageBusResponse> {
        
        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_modulockerImport },
                    uuidInstall
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao importar o Modulocker';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return {
                code: MessageBusResponseCode.Error,
                message: errorMsg
            };
        }
    }
}