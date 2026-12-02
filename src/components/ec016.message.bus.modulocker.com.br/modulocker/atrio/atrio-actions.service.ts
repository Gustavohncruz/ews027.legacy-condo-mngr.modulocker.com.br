import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { AtrioCallActionInterface } from "src/components/ec010.types.modulocker.com.br/atrio/call-action/call-action.interface";
import { firstValueFrom, timeout } from "rxjs";
import { ActionResponseInterface } from "src/components/ec010.types.modulocker.com.br/atrio/atrio-response/atrio-response.interface";
import {
    AtrioExecShellRequestInterface,
    AtrioExecShellResponseInterface,
    AtrioExecSqlRequestInterface,
    AtrioExecSqlResponseInterface,
} from "./types/atrio-exec.interface";

// Espera do device quando o chamador nao diz; o ews005 usa o mesmo padrao.
const EXEC_DEFAULT_TIMEOUT_MS = 30000;
// Folga do bus sobre a espera do device: o ews005 ainda consulta a conexao no
// broker e o cadastro antes do RPC.
const EXEC_BUS_MARGIN_MS = 15000;

@Injectable()
export class BusAtrioActionService {

    constructor(
        @Inject(MessageBusClients.busClient)
        private readonly client: ClientProxy
    ) { }

    async updateApk(data: AtrioCallActionInterface): Promise<ActionResponseInterface> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.atrioUpdateApk },
                    data,
                ).pipe(timeout(10000))
            );

            return response;

        } catch (error) {

            Logger.error(`Falha ao notificar atualização do apk -> ` + JSON.stringify(data));
            throw new Error(`Falha ao notificar atualização do apk`);
        }
    }

    /**
     * @brief Executa uma linha no terminal do self-storage e espera a saida.
     *        Sem resposta do ews005 e' `ok: false`, nao excecao.
     */
    async execShell(data: AtrioExecShellRequestInterface): Promise<AtrioExecShellResponseInterface> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.atrioExecShell },
                    data,
                ).pipe(timeout((data.timeoutMs ?? EXEC_DEFAULT_TIMEOUT_MS) + EXEC_BUS_MARGIN_MS)),
                { defaultValue: undefined }
            );

            return response ?? { ok: false, message: 'Sem resposta do ews005' };

        } catch (error) {

            const message = error instanceof Error ? error.message : String(error);

            Logger.error(`Falha ao executar shell em ${data?.serialNumber} -> ${message}`, '', 'BusAtrioActionService');
            return { ok: false, message };
        }
    }

    /**
     * @brief Executa uma consulta no banco local do self-storage. Sem resposta
     *        do ews005 e' `ok: false`, nao excecao.
     */
    async execSql(data: AtrioExecSqlRequestInterface): Promise<AtrioExecSqlResponseInterface> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.atrioExecSql },
                    data,
                ).pipe(timeout((data.timeoutMs ?? EXEC_DEFAULT_TIMEOUT_MS) + EXEC_BUS_MARGIN_MS)),
                { defaultValue: undefined }
            );

            return response ?? { ok: false, message: 'Sem resposta do ews005' };

        } catch (error) {

            const message = error instanceof Error ? error.message : String(error);

            Logger.error(`Falha ao executar SQL em ${data?.serialNumber} -> ${message}`, '', 'BusAtrioActionService');
            return { ok: false, message };
        }
    }
}