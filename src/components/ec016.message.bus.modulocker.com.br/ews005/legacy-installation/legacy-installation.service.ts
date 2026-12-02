import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import {
    LegacyInstallationRequestInterface,
    LegacyInstallationResponseInterface,
} from "./types/legacy-installation.interface";

/**
 * @description Acompanha, no cadastro legado do ews005, o que foi decidido
 * sobre o condomínio no ews034: habilitar o condomínio ativa a instalação dos
 * modulockers dele, desabilitar desativa.
 *
 * Falhar aqui não invalida a decisão sobre o condomínio — os modulockers já
 * saem da varredura pelo recorte do parque instalado. Por isso o erro vira
 * resposta, não exceção.
 */
@Injectable()
export class BusLegacyInstallationService {

    private readonly logger = new Logger(BusLegacyInstallationService.name);

    constructor(
        @Inject(MessageBusClients.busClient)
        private readonly client: ClientProxy,
    ) { }

    async setInstallation(
        data: LegacyInstallationRequestInterface,
    ): Promise<LegacyInstallationResponseInterface> {

        if (!data?.serialNumbers?.length)
            return { ok: true, changed: [] };

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ML_LEGACY_SET_INSTALLATION },
                    data
                ).pipe(timeout(30000)),
                { defaultValue: undefined }
            );

            return response ?? { ok: false, changed: [], message: 'Sem resposta do ews005' };

        } catch (error) {

            const errorMsg = `Falha ao ${data.active ? 'ativar' : 'desativar'} a instalacao legada: ${error?.message ?? error}`;
            this.logger.error(errorMsg);
            return { ok: false, changed: [], message: errorMsg };
        }
    }
}
