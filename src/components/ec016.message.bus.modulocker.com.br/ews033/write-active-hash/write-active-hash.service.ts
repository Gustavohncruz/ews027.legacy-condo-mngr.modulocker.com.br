import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponseCode } from "../../message-bus-response.interface";
import { WriteActiveHashRequestInterface } from "./types/write-active-hash-request.interface";
import { WriteActiveHashResponse } from "./types/write-active-hash-response.interface";

/**
 * @description Dispara no ews033 a ativação de um modulocker (write-active-hash).
 * O ews034 só envia o gatilho (serialNumber); o ews033/firmware calcula o HMAC
 * e grava o parâmetro CONDO_ACTIVATED localmente.
 */
@Injectable()
export class BusWriteActiveHashService {

    private readonly logger = new Logger(BusWriteActiveHashService.name);

    constructor(
        @Inject(MessageBusClients.busEws033Client)
        private readonly client: ClientProxy
    ) { }

    async writeActiveHash(data: WriteActiveHashRequestInterface): Promise<WriteActiveHashResponse> {

        let response: WriteActiveHashResponse = {
            code: MessageBusResponseCode.Error,
            message: '',
        };

        try {

            const result = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews033_writeActiveHash },
                    data
                ).pipe(timeout(40000)),
                { defaultValue: undefined }
            );

            response.code = result?.code ?? MessageBusResponseCode.Error;
            response.message = result?.message ?? '';
            response.payload = result?.payload;

            return response;

        } catch (error) {

            const errorMsg = 'Falha ao ativar o modulocker (write-active-hash)';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            response.code = MessageBusResponseCode.Error;
            response.message = errorMsg;

            return response;
        }
    }
}
