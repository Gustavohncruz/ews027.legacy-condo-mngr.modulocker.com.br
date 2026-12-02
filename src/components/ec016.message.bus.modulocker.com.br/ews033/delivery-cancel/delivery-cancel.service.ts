import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponseCode } from "../../message-bus-response.interface";
import { DeliveryCancelRequestInterface } from "./types/delivery-cancel-request.interface";
import { DeliveryCancelResponse } from "./types/delivery-cancel-response.interface";

@Injectable()
export class BusDeliveryCancelService {

    private readonly logger = new Logger(BusDeliveryCancelService.name);

    constructor(
        @Inject(MessageBusClients.busEws033Client)
        private readonly client: ClientProxy
    ) { }

    async cancel(data: DeliveryCancelRequestInterface): Promise<DeliveryCancelResponse> {

        let response: DeliveryCancelResponse = {
            code: MessageBusResponseCode.Error,
            message: '',
        };

        try {

            const result = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews033_deliveryCancel },
                    data
                ).pipe(timeout(40000)),
                { defaultValue: undefined }
            );

            response.code = result?.code ?? MessageBusResponseCode.Error;
            response.message = result?.message ?? '';
            response.payload = result?.payload;

            return response;

        } catch (error) {

            const errorMsg = 'Falha ao cancelar encomendas no dispositivo';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            response.code = MessageBusResponseCode.Error;
            response.message = errorMsg;

            return response;
        }
    }
}
