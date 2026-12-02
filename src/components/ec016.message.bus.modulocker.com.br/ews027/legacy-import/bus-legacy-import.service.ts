import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";
import { QueryFormaterInterface } from "src/components/ec010.types.modulocker.com.br/condo-admin/query-result.interface";
import { LegacyCondoListRequestInterface } from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-condo-list-item.interface";
import { LegacyCondoSnapshotInterface } from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-condo-snapshot.interface";
import { LegacyDeliveryPageInterface, LegacyDeliveryPageRequestInterface } from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-delivery-page.interface";
import { LegacySetAppOnlyRequestInterface } from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-app-only.interface";

/**
 * @description Leitura do legado Delphi para a importação de condomínios —
 * PROPOSTA-IMPORTACAO-LEGADO §6.1 (T1). Fila `ews027.message.bus`.
 *
 * É um leitor: nenhum destes métodos escreve no destino (R2), e nenhum escreve
 * no Delphi durante a importação (R4). A única escrita é `setAppOnly`, que roda
 * **depois** da importação aplicada (D1/T8).
 */
@Injectable()
export class BusLegacyImportService {

    private readonly logger = new Logger(BusLegacyImportService.name);

    constructor(
        @Inject(MessageBusClients.busEws027Client)
        private readonly client: ClientProxy,
    ) { }

    /**
     * Lista os condomínios do legado, paginada, no molde de `condo-info-list`.
     * O item é um `LegacyCondoListItemInterface` dentro do `data`.
     */
    async listCondos(request: LegacyCondoListRequestInterface): Promise<QueryFormaterInterface> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_legacyImportCondoList },
                    request
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            const errorMsg = 'Falha ao listar os condomínios do legado';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    /**
     * Snapshot completo de um `MLINSTALL` (§6.4).
     *
     * Timeout largo: a leitura varre MCMs, módulos, boxes, moradores, vínculos e
     * as três fontes de configuração de um install inteiro numa única resposta.
     * Retorna `undefined` quando o ews027 não responde — o chamador precisa
     * distinguir "sem snapshot" de "snapshot vazio", porque gravar um snapshot
     * incompleto violaria R1 (o snapshot é imutável depois de gravado).
     */
    async getCondoSnapshot(uuidInstall: string): Promise<LegacyCondoSnapshotInterface> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_legacyImportCondoSnapshot },
                    { uuidInstall }
                ).pipe(timeout(120000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            const errorMsg = 'Falha ao obter o snapshot do condomínio legado';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    /**
     * Página de encomendas do install, com a trilha `MLLOGTRANSACAO` de cada
     * item (§5.6). A paginação é do chamador — a base de QA já tem 9.324
     * transações num único ambiente.
     */
    async getDeliveries(request: LegacyDeliveryPageRequestInterface): Promise<LegacyDeliveryPageInterface> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_legacyImportDeliveries },
                    request
                ).pipe(timeout(60000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            const errorMsg = 'Falha ao obter as encomendas do condomínio legado';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    /**
     * Marca "apenas aplicativo": grava `MLMCM.MANAGEMENTNODEJS` em todos os MCMs
     * do install (D1/T8). Escrita no Delphi — só pode ser chamada **depois** da
     * importação aplicada, nunca durante (R4).
     */
    async setAppOnly(request: LegacySetAppOnlyRequestInterface): Promise<MessageBusResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_legacyImportSetAppOnly },
                    request
                ).pipe(timeout(30000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            const errorMsg = 'Falha ao marcar o condomínio legado como apenas aplicativo';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return {
                code: MessageBusResponseCode.Error,
                message: errorMsg
            };
        }
    }
}
