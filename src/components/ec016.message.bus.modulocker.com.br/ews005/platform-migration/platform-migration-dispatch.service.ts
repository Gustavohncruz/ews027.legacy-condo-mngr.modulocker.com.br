import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import {
    PlatformMigrationDispatchRequestInterface,
    PlatformMigrationDispatchResponseInterface,
} from "./types/platform-migration-dispatch.interface";

/**
 * @description Dispara no ews005 o comando MUP de migracao de plataforma
 * (UpdateToNewPlataform) para um tablet legado. O MUP e' RPC sincrono de 30 s,
 * por isso o timeout do bus e' maior (40 s), como no write-active-hash.
 */
@Injectable()
export class BusPlatformMigrationDispatchService {

    private readonly logger = new Logger(BusPlatformMigrationDispatchService.name);

    constructor(
        @Inject(MessageBusClients.busClient)
        private readonly client: ClientProxy,
    ) { }

    async dispatch(data: PlatformMigrationDispatchRequestInterface): Promise<PlatformMigrationDispatchResponseInterface> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews005_platformMigrationDispatch },
                    data
                ).pipe(timeout(40000)),
                { defaultValue: undefined }
            );

            return response ?? { ok: false, message: 'Sem resposta do ews005' };

        } catch (error) {

            const errorMsg = 'Falha ao disparar o comando de migracao no ews005';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            return { ok: false, message: errorMsg };
        }
    }
}
