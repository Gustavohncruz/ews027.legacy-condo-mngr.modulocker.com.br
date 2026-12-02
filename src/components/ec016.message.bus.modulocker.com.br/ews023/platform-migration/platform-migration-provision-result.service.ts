import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import {
    PlatformMigrationProvisionResultRequestInterface,
} from "./types/platform-migration-provision-result.interface";

/**
 * @description Reporta ao ews023 o resultado do provisionamento de hardware de um
 * item de migracao (sucesso/falha com stack). Consumido pelo ews008 (M17).
 */
@Injectable()
export class BusPlatformMigrationProvisionResultService {

    private readonly logger = new Logger(BusPlatformMigrationProvisionResultService.name);

    constructor(
        @Inject(MessageBusClients.busEws023Client)
        private readonly client: ClientProxy,
    ) { }

    async report(data: PlatformMigrationProvisionResultRequestInterface): Promise<boolean> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews023_platformMigrationProvisionResult },
                    data
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return !!response?.ok;

        } catch (error) {

            this.logger.error(`Falha ao reportar resultado de provisionamento ao ews023 -> ${JSON.stringify(error)}`);
            return false;
        }
    }
}
