import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import {
    LegacyUpdateApkRequestInterface,
    LegacyUpdateApkResponseInterface,
} from "./types/legacy-update-apk.interface";

/**
 * @description Manda o ews005 notificar a atualizacao de APK de um Modulocker
 * Condo LEGADO. Do outro lado a chamada vira a action 6 do app antigo, entregue
 * pelo proxy `ml.legacy.<serial>` — que e' RPC sincrono com o device e espera
 * ate' 120 s, por isso o timeout do bus e' maior (130 s).
 */
@Injectable()
export class BusLegacyUpdateApkService {

    private readonly logger = new Logger(BusLegacyUpdateApkService.name);

    constructor(
        @Inject(MessageBusClients.busClient)
        private readonly client: ClientProxy,
    ) { }

    async updateApk(data: LegacyUpdateApkRequestInterface): Promise<LegacyUpdateApkResponseInterface> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ML_LEGACY_UPDATE_APK },
                    data
                ).pipe(timeout(130000)),
                { defaultValue: undefined }
            );

            return response ?? { ok: false, message: 'Sem resposta do ews005' };

        } catch (error) {

            const errorMsg = `Falha ao notificar a atualizacao do apk legado: ${error?.message ?? error}`;
            this.logger.error(`${data?.serialNumber}: ${errorMsg}`);
            return { ok: false, message: errorMsg };
        }
    }
}
