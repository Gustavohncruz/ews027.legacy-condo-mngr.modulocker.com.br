import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponseCode } from "../../message-bus-response.interface";
import { DeliveryRenewRequestInterface } from "./types/delivery-renew-request.interface";
import { DeliveryRenewResponse } from "./types/delivery-renew-response.interface";

@Injectable()
export class BusDeliveryRenewService {

    private readonly logger = new Logger(BusDeliveryRenewService.name);

    constructor(
        @Inject(MessageBusClients.busEws033Client)
        private readonly client: ClientProxy
    ) { }

    async renew(data: DeliveryRenewRequestInterface): Promise<DeliveryRenewResponse> {

        let response: DeliveryRenewResponse = {
            code: MessageBusResponseCode.Error,
            message: '',
        };

        try {

            const result = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews033_deliveryRenew },
                    data
                ).pipe(timeout(40000)),
                { defaultValue: undefined }
            );

            response.code = result?.code ?? MessageBusResponseCode.Error;
            response.message = result?.message ?? '';
            response.payload = result?.payload;

            return response;

        } catch (error) {

            const errorMsg = 'Falha ao renovar encomendas no dispositivo';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            response.code = MessageBusResponseCode.Error;
            response.message = errorMsg;

            return response;
        }
    }
}
