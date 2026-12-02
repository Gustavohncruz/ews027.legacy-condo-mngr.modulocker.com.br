import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import {
    IEzVaultGenerated,
    IEzVaultOpenBoxGenerate,
    IEzVaultMaintenanceGenerate,
    IEzVaultAdminEmergencyOpenGenerate,
    IEzVaultAdminOpenBoxGenerate,
    IEzVaultAdminCollectGenerate,
    IEzVaultAdminAppendGenerate,
    IEzVaultAdminBoxResolveGenerate,
    IEzVaultCollectGenerate,
    IEzVaultCorreiosProfileGenerate,
    IEzVaultAlarmCommandGenerate,
    IEzVaultPickupExtendedGenerate,
    IEzVaultLegacyGenerated,
    IEzVaultLegacyPickupExtendedGenerate
} from "src/components/ec010.types.modulocker.com.br/ews-007/ez-vault/ez-vault-generator.types";
import { firstValueFrom, timeout } from "rxjs";

@Injectable()
export class BusEzVaultService {
    constructor(
        @Inject(MessageBusClients.busEws007Client)
        private readonly client: ClientProxy
    ) { }

    async createOpenBoxTicket(data: IEzVaultOpenBoxGenerate): Promise<IEzVaultGenerated> {
        try {
            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ezVaultCreateOpenBoxesTicket },
                    data
                ).pipe(timeout(15000))
            );

            return response;
        } catch (error) {
            let errorMsg = 'Falha ao criar ticket de abertura de caixa';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEzVaultService');
            throw new Error(errorMsg);
        }
    }

    async createMaintenanceTicket(data: IEzVaultMaintenanceGenerate): Promise<IEzVaultGenerated> {
        try {
            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ezVaultCreateMaintenanceTicket },
                    data
                ).pipe(timeout(15000))
            );

            return response;
        } catch (error) {
            let errorMsg = 'Falha ao criar ticket de manutenção';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEzVaultService');
            throw new Error(errorMsg);
        }
    }

    async createAdminEmergencyOpenTicket(data: IEzVaultAdminEmergencyOpenGenerate): Promise<IEzVaultGenerated> {
        try {
            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ezVaultCreateAdminEmergencyOpenTicket },
                    data
                ).pipe(timeout(15000))
            );

            return response;
        } catch (error) {
            let errorMsg = 'Falha ao criar ticket de abertura de emergência do admin';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEzVaultService');
            throw new Error(errorMsg);
        }
    }

    async createAdminOpenBoxTicket(data: IEzVaultAdminOpenBoxGenerate): Promise<IEzVaultGenerated> {
        try {
            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ezVaultCreateAdminOpenBoxTicket },
                    data
                ).pipe(timeout(15000))
            );

            return response;
        } catch (error) {
            let errorMsg = 'Falha ao criar ticket de abertura de caixa do admin';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEzVaultService');
            throw new Error(errorMsg);
        }
    }

    async createAdminCollectTicket(data: IEzVaultAdminCollectGenerate): Promise<IEzVaultGenerated> {
        try {
            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ezVaultCreateAdminCollectTicket },
                    data
                ).pipe(timeout(15000))
            );

            return response;
        } catch (error) {
            let errorMsg = 'Falha ao criar ticket de coleta do admin';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEzVaultService');
            throw new Error(errorMsg);
        }
    }

    async createAdminAppendTicket(data: IEzVaultAdminAppendGenerate): Promise<IEzVaultGenerated> {
        try {
            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ezVaultCreateAdminAppendTicket },
                    data
                ).pipe(timeout(15000))
            );

            return response;
        } catch (error) {
            let errorMsg = 'Falha ao criar ticket de append do admin';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEzVaultService');
            throw new Error(errorMsg);
        }
    }

    async createAdminBoxResolveTicket(data: IEzVaultAdminBoxResolveGenerate): Promise<IEzVaultGenerated> {
        try {
            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ezVaultCreateAdminBoxResolveTicket },
                    data
                ).pipe(timeout(15000))
            );

            return response;
        } catch (error) {
            let errorMsg = 'Falha ao criar ticket de resolução de caixa do admin';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEzVaultService');
            throw new Error(errorMsg);
        }
    }

    async createCollectTicket(data: IEzVaultCollectGenerate): Promise<IEzVaultGenerated> {
        try {
            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ezVaultCreateCollectTicket },
                    data
                ).pipe(timeout(15000))
            );

            return response;
        } catch (error) {
            let errorMsg = 'Falha ao criar ticket de coleta';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEzVaultService');
            throw new Error(errorMsg);
        }
    }

    async createCorreiosProfileTicket(data: IEzVaultCorreiosProfileGenerate): Promise<IEzVaultGenerated> {
        try {
            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ezVaultCreateCorreiosProfileTicket },
                    data
                ).pipe(timeout(15000))
            );

            return response;
        } catch (error) {
            let errorMsg = 'Falha ao criar ticket de perfil dos Correios';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEzVaultService');
            throw new Error(errorMsg);
        }
    }

    async createAlarmCommandTicket(data: IEzVaultAlarmCommandGenerate): Promise<IEzVaultGenerated> {
        try {
            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ezVaultCreateAlarmCommandTicket },
                    data
                ).pipe(timeout(15000))
            );

            return response;
        } catch (error) {
            let errorMsg = 'Falha ao criar ticket de comando do alarme';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEzVaultService');
            throw new Error(errorMsg);
        }
    }

    async createPickupExtendedTicket(data: IEzVaultPickupExtendedGenerate): Promise<IEzVaultGenerated> {
        try {
            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ezVaultCreatePickupExtendedTicket },
                    data
                ).pipe(timeout(15000))
            );

            return response;
        } catch (error) {
            let errorMsg = 'Falha ao criar ticket de retirada com extensão de prazo';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEzVaultService');
            throw new Error(errorMsg);
        }
    }

    async createLegacyPickupExtendedTicket(data: IEzVaultLegacyPickupExtendedGenerate): Promise<IEzVaultLegacyGenerated> {
        try {
            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ezVaultCreateLegacyPickupExtendedTicket },
                    data
                ).pipe(timeout(15000))
            );

            return response;
        } catch (error) {
            let errorMsg = 'Falha ao criar ticket legado de retirada com extensão de prazo';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEzVaultService');
            throw new Error(errorMsg);
        }
    }
}
