import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "../message-bus-response.interface";
import { ServiceSettingsPutRequestInterface } from "src/components/ec010.types.modulocker.com.br/service-settings/service-settings.interface";

/**
 * Leitura e escrita dos parâmetros persistidos de um serviço.
 *
 * Só entram no mapa os serviços que já importam o ec031.service-settings-editor;
 * para os outros a fila não tem quem responda.
 */
@Injectable()
export class BusServiceSettingsService {

    private readonly logger = new Logger(BusServiceSettingsService.name);

    private readonly clients: Record<string, ClientProxy>;

    constructor(
        @Inject(MessageBusClients.busWppClient)
        ews003: ClientProxy,
    ) {
        this.clients = { ews003 };
    }

    list(): string[] {
        return Object.keys(this.clients);
    }

    async get(serviceId: string): Promise<MessageBusResponse> {
        return this.call(serviceId, MessageBusServicesName.serviceSettingsGet, {});
    }

    async put(serviceId: string, request: ServiceSettingsPutRequestInterface): Promise<MessageBusResponse> {
        return this.call(serviceId, MessageBusServicesName.serviceSettingsPut, request);
    }

    private async call(serviceId: string, cmd: string, payload: unknown): Promise<MessageBusResponse> {

        const client = this.clients[serviceId];

        if (!client) {
            return {
                code: MessageBusResponseCode.NotFound,
                message: `Serviço ${serviceId} não expõe parâmetros`,
            };
        }

        try {

            const result = await firstValueFrom(
                client.send({ cmd }, payload).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return {
                code: result?.code ?? MessageBusResponseCode.Error,
                message: result?.message ?? '',
                payload: result?.payload,
            };

        } catch (error) {

            this.logger.error(`Falha em ${cmd} no ${serviceId} -> ${JSON.stringify(error)}`);

            return {
                code: MessageBusResponseCode.Error,
                message: `Falha ao falar com o ${serviceId}`,
            };
        }
    }
}
