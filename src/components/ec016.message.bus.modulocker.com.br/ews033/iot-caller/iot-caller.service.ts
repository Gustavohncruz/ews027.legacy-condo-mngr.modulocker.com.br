import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MqttUserCreateInterface } from "src/components/ec010.types.modulocker.com.br/ews033/mqtt-client/mqtt-user.interface";
import { firstValueFrom, timeout } from "rxjs";
import { IotCallerRequestInterface } from "src/components/ec010.types.modulocker.com.br/ews033/iot-caller/iot-caller-request.interface";
import { MessageBusResponse } from "../../message-bus-response.interface";

@Injectable()
export class BusIotCallerService {

    private readonly logger = new Logger(BusIotCallerService.name);

    constructor(
        @Inject(MessageBusClients.busEws033Client)
        private readonly client: ClientProxy
    ) { }

    async writeDeviceSettings(data: IotCallerRequestInterface): Promise<boolean> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews033_writeDeviceSettings },
                    data
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao atualizar settings no device';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    async writeCondoUnits(data: IotCallerRequestInterface): Promise<MessageBusResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews033_writeUnits },
                    data
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao atualizar settings no device';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    async updateBoxesAttribute(data: IotCallerRequestInterface): Promise<boolean> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews033_updateBoxesAttribute },
                    data
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao atualizar boxes attribute no device';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    async updateCondoUnits(data: IotCallerRequestInterface): Promise<MessageBusResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews033_updateUnits },
                    data
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao atualizar settings no device';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    /**
     * Zera o cadastro do condominio no modulocker (destinatarios, unidades e
     * tipos de complemento) e descarta o que estava pendente no outbox dele.
     * `message` traz o codigo da procedure (ex.: NotFound no firmware sem ela).
     */
    async condoFullResync(data: Pick<IotCallerRequestInterface, 'serialNumber'>): Promise<MessageBusResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews033_condoFullResync },
                    data
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao zerar o cadastro do condominio no device';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    /**
     * Le as local-settings do modulocker, sem as chaves de identidade e os
     * segredos. `payload` e o mapa `{ KEY: "valor" }`; `message` traz o codigo
     * da procedure (ex.: NotFound no firmware sem ela).
     */
    async readLocalSettings(data: Pick<IotCallerRequestInterface, 'serialNumber'>): Promise<MessageBusResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews033_readLocalSettings },
                    data
                ).pipe(timeout(40000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao ler as local-settings do device';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
}
