import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";
import { IBoxesAvailableCacheGetRequest, IBoxesAvailableGetByCondoRequest } from "src/components/ec010.types.modulocker.com.br/ews008/boxes-available/boxes-available-req.interface";

@Injectable()
export class BusBoxesAvailableService {

    constructor(
        @Inject(MessageBusClients.busEws008Client)
        private readonly client: ClientProxy
    ) { }

    /**
     * @param data seriais a consultar no cache de boxes disponiveis
     * @returns IBoxesInfoList; entrada nula significa serial sem keepalive na janela
     */
    async getFromCache(data: IBoxesAvailableCacheGetRequest): Promise<MessageBusResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews008_boxesAvailableCacheGet },
                    data
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            const errorMsg = 'Falha ao consultar o cache de boxes disponiveis';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return {
                code: MessageBusResponseCode.Error,
                message: errorMsg
            };
        }
    }

    async getByCondo(data: IBoxesAvailableGetByCondoRequest): Promise<MessageBusResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews008_boxesAvailableGetBayCondo },
                    data
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao notificar keepalive';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return {
                code: MessageBusResponseCode.Error,
                message: errorMsg
            };
        }
    }
}