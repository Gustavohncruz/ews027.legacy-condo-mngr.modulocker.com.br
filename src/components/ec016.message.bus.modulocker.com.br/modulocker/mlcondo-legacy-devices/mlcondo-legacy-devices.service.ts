import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { ILegacyDevicesPage, IMlLegacyDevice, IRequestLegacyDetails, IRequestLegacyDeviceById, IRequestLegacyDevices } from "./mlcondo-legacy-devices.dto";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";

@Injectable()
export class MlCondoLegacyDevicesService {

    constructor(
        @Inject(MessageBusClients.busClient)
        private readonly client: ClientProxy,
    ) {}

    /**
     * @brief busca a lista de dispositivos do sistema
     * @param data 
     * @returns 
     */
    async getDevices(data: IRequestLegacyDevices): Promise<IMlLegacyDevice[]> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ML_LEGACY_DEVICES },
                    data ,
                ).pipe(timeout(10000))
            );

            return response;

        } catch (error) {

            Logger.error(`Erro ao buscar status do equipamento`);
            throw new Error(`Falha ao buscar status do equipamento: ${error.message}`);
        }
    }

    /**
     * @brief busca uma página do cadastro com o total junto
     *
     * Preferir este ao `getDevices` em varredura: o total vem da mesma consulta
     * da página, então não há como um estar filtrado diferente do outro.
     *
     * @param data
     * @returns
     */
    async getDevicesPage(data: IRequestLegacyDevices): Promise<ILegacyDevicesPage> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ML_LEGACY_DEVICES_PAGE },
                    data ,
                ).pipe(timeout(10000))
            );

            return response;

        } catch (error) {

            Logger.error(`Erro ao buscar a página de equipamentos`);
            throw new Error(`Falha ao buscar a página de equipamentos: ${error.message}`);
        }
    }

    /**
     * @brief busca detalhes de um dispositivo
     * @param data
     */
    async getDeviceDetails(data: IRequestLegacyDetails):Promise<IMlLegacyDevice[]> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ML_LEGACY_DETAILS },
                    data 
                ).pipe(timeout(10000))
            );

            return response;

        } catch (error) {

            Logger.error(`Erro ao buscar status do equipamento`);
            throw new Error(`Falha ao buscar status do equipamento: ${error.message}`);
        }
    }

    /**
     * @brief carrega uma lista de detalhes
     * @param devices 
     * @returns 
     */
    async getDetailsFromDevices(devices: string[]): Promise<Map<string, IMlLegacyDevice>> {

        let info: Map<string,any> = new Map<string,any>();
        const infoDevices = await this.getDeviceDetails({
            devices: devices,
            limit: devices.length,
            offset: 0
        })

        infoDevices.forEach((device)=>{
            info.set(device.mlSerialNumber,device);
        })

        return info;
    }

    async findDeviceById(data: IRequestLegacyDeviceById): Promise<IMlLegacyDevice> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ML_LEGACY_DEVICE_BY_ID },
                    data 
                ).pipe(timeout(10000))
            );

            return response;

        } catch (error) {

            Logger.error(`Erro ao buscar dispositivo por ID`);
            throw new Error(`Falha ao buscar dispositivo por ID: ${error.message}`);
        }

    }
}
