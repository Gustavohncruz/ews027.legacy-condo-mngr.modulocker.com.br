import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponseCode } from "../../message-bus-response.interface";
import { DoorLeftOpenedResolveRequestInterface } from "./types/door-leftopened-resolve-request.interface";
import { DoorLeftOpenedResolveResponse } from "./types/door-leftopened-resolve-response.interface";

@Injectable()
export class BusDoorLeftOpenedResolveService {

    private readonly logger = new Logger(BusDoorLeftOpenedResolveService.name);

    constructor(
        @Inject(MessageBusClients.busEws033Client)
        private readonly client: ClientProxy
    ) { }

    async resolve(data: DoorLeftOpenedResolveRequestInterface): Promise<DoorLeftOpenedResolveResponse> {

        let response: DoorLeftOpenedResolveResponse = {
            code: MessageBusResponseCode.Error,
            message: '',
        };

        try {

            const result = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews033_doorLeftOpenedResolve },
                    data
                ).pipe(timeout(40000)),
                { defaultValue: undefined }
            );

            response.code = result?.code ?? MessageBusResponseCode.Error;
            response.message = result?.message ?? '';
            response.payload = result?.payload;

            return response;

        } catch (error) {

            const errorMsg = 'Falha ao resolver porta deixada aberta no dispositivo';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            response.code = MessageBusResponseCode.Error;
            response.message = errorMsg;

            return response;
        }
    }
}
