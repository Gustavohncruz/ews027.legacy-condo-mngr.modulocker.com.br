import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { firstValueFrom, timeout } from "rxjs";
import {
    DeviceSimEnrichRequest,
    DeviceSimEnrichResponse,
    DeviceSimItem,
    DeviceSimListResponse
} from "src/components/ec010.types.modulocker.com.br/ews008/device-sim/device-sim.interface";

/**
 * Canal dos chips: o ews008 e dono do cadastro (serial, tipo de conexao e
 * ICCID) e quem monitora o consumo na operadora le por aqui, em vez de tocar a
 * tabela de devices.
 */
@Injectable()
export class BusDeviceSimService {

    private readonly logger = new Logger(BusDeviceSimService.name);

    constructor(
        @Inject(MessageBusClients.busEws008Client)
        private readonly client: ClientProxy
    ) { }

    /** Devices ativos com chip cadastrado. Lista vazia quando o ews008 nao responde. */
    async list(): Promise<DeviceSimItem[]> {

        try {

            const response = await firstValueFrom(
                this.client.send<DeviceSimListResponse>(
                    { cmd: MessageBusServicesName.ews008_deviceSimList },
                    {}
                ).pipe(timeout(30000)),
                { defaultValue: undefined }
            );

            return response?.devices ?? [];

        } catch (error) {

            const errorMsg = 'Falha ao listar os devices com chip';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    /** Grava no ews008 a identidade do chip lida na operadora. */
    async enrich(request: DeviceSimEnrichRequest): Promise<number> {

        try {

            const response = await firstValueFrom(
                this.client.send<DeviceSimEnrichResponse>(
                    { cmd: MessageBusServicesName.ews008_deviceSimEnrich },
                    request
                ).pipe(timeout(30000)),
                { defaultValue: undefined }
            );

            return response?.updated ?? 0;

        } catch (error) {

            const errorMsg = 'Falha ao gravar a identidade dos chips';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
}
