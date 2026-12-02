import { Controller, Logger } from "@nestjs/common";
import { MessagePattern } from "@nestjs/microservices";
import { LegacyImportReaderService } from "src/common/services/legacy-import/legacy-import-reader.service";
import { LegacyAppOnlyService } from "src/common/services/legacy-import/legacy-app-only.service";
import { QueryFormaterInterface } from "src/components/ec010.types.modulocker.com.br/condo-admin/query-result.interface";
import { LegacyCondoListRequestInterface } from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-condo-list-item.interface";
import { LegacyCondoSnapshotInterface } from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-condo-snapshot.interface";
import {
    LegacyDeliveryPageInterface,
    LegacyDeliveryPageRequestInterface,
} from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-delivery-page.interface";
import { LegacySetAppOnlyRequestInterface } from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-app-only.interface";
import { MessageBusServicesName } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";
import { AppError } from "src/common/exceptions/appError";

/**
 * Leitura do legado exposta por message bus (PROPOSTA §6.1, fila
 * `ews027.message.bus`).
 *
 * Só o DTO do `ec010.types` atravessa a fronteira — `MlUsuario`/`MlMcm` e
 * qualquer outra entidade Delphi ficam do lado de cá (Anti-Corruption Layer, §4).
 *
 * O quarto pattern da §6.1, `bus-legacy-import-set-app-only`
 * (`MessageBusServicesName.ews027_legacyImportSetAppOnly`), é a única escrita
 * autorizada no Delphi (T8, resposta ao D1) — roda por último, depois de todos
 * os appliers e antes das encomendas (R6).
 */
@Controller()
export class BusLegacyImportController {

    private readonly logger = new Logger(BusLegacyImportController.name);

    constructor(
        private readonly readerService: LegacyImportReaderService,
        private readonly appOnlyService: LegacyAppOnlyService,
    ) { }

    /**
     * @brief Lista os condomínios do legado com os agregados da tela de importação
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_legacyImportCondoList })
    async handleList(data: LegacyCondoListRequestInterface): Promise<QueryFormaterInterface> {

        try {

            return await this.readerService.listCondos(data);

        } catch (error) {
            this.logger.error(`Falha ao listar condomínios do legado: ${error?.message}`, error?.stack);
            throw error;
        }
    }

    /**
     * @brief Devolve o snapshot cru e imutável de um condomínio legado (§6.4)
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_legacyImportCondoSnapshot })
    async handleSnapshot(data: { uuidInstall: string }): Promise<LegacyCondoSnapshotInterface> {

        try {

            return await this.readerService.buildSnapshot(data?.uuidInstall);

        } catch (error) {
            this.logger.error(`Falha ao montar o snapshot do install ${data?.uuidInstall}: ${error?.message}`, error?.stack);
            throw error;
        }
    }

    /**
     * @brief Devolve uma página de encomendas com a trilha `MLLOGTRANSACAO` (§5.6)
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_legacyImportDeliveries })
    async handleDeliveries(data: LegacyDeliveryPageRequestInterface): Promise<LegacyDeliveryPageInterface> {

        try {

            return await this.readerService.readDeliveries(data);

        } catch (error) {
            this.logger.error(`Falha ao ler encomendas do install ${data?.uuidInstall}: ${error?.message}`, error?.stack);
            throw error;
        }
    }

    /**
     * @brief Marca `MLMCM.MANAGEMENTNODEJS` de todos os MCMs do install — única
     * escrita autorizada no Delphi pela importação (T8, resposta ao D1)
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_legacyImportSetAppOnly })
    async handleSetAppOnly(data: LegacySetAppOnlyRequestInterface): Promise<MessageBusResponse> {

        try {

            return await this.appOnlyService.setAppOnly(data);

        } catch (error) {

            this.logger.error(`Falha ao marcar apenas-aplicativo do install ${data?.uuidInstall}: ${error?.message}`, error?.stack);

            return {
                code: error instanceof AppError && error.statusCode === 404
                    ? MessageBusResponseCode.NotFound
                    : MessageBusResponseCode.Error,
                message: error?.message ?? 'Falha ao marcar apenas-aplicativo no legado',
            };
        }
    }
}
