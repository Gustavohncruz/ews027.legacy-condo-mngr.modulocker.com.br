import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import {
    PlatformMigrationStepRequestInterface,
} from "./types/platform-migration-step.interface";

/**
 * @description Reporta ao ews023 um step de migracao de plataforma em nome de um
 * servico (fire-and-wait leve). O trail do item e' append-only no ews023 (M05).
 */
@Injectable()
export class BusPlatformMigrationStepService {

    private readonly logger = new Logger(BusPlatformMigrationStepService.name);

    constructor(
        @Inject(MessageBusClients.busEws023Client)
        private readonly client: ClientProxy,
    ) { }

    async report(data: PlatformMigrationStepRequestInterface): Promise<boolean> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews023_platformMigrationStep },
                    data
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return !!response?.ok;

        } catch (error) {

            this.logger.error(`Falha ao reportar step de migracao ao ews023 -> ${JSON.stringify(error)}`);
            return false;
        }
    }
}
