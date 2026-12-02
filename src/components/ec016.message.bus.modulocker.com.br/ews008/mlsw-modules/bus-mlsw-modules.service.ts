import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MlswModulesReadRequestInterface, MlswModulesReadResultInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-modules.interface";
import { MlswModulesReportRequestInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-modules-report.interface";

/**
 * Configuração de módulos do MLSW: o download que o device pede (RP3) e o
 * reporte do inventário que ele encontrou no barramento (RP4).
 *
 * `readModules` devolve `null` quando o ews008 não tem versão mais nova que a
 * do equipamento — o device responde 204 e segue com a configuração local.
 *
 * Timeout de 15 s nos dois, pela mesma razão do client de eventos.
 */
@Injectable()
export class BusMlswModulesService {

    private readonly logger = new Logger(BusMlswModulesService.name);

    constructor(
        @Inject(MessageBusClients.busEws008Client)
        private readonly client: ClientProxy
    ) { }

    async readModules(data: MlswModulesReadRequestInterface): Promise<MlswModulesReadResultInterface | null> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews008_mlswModulesRead },
                    data
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response ?? null;

        } catch (error) {

            let errorMsg = 'Falha ao ler a configuração de módulos do MLSW';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    async reportModules(data: MlswModulesReportRequestInterface): Promise<boolean> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews008_mlswModulesReport },
                    data
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao reportar a configuração de módulos do MLSW';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
}
