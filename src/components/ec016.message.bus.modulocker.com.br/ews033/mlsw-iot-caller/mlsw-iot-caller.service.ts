import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";
import { MlswProcedureRequestInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-procedure.interface";
import { MlswStatusReadRequestInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-status.interface";
import { MlswSettingsReadRequestInterface, MlswSettingsWriteRequestInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-settings.interface";
import { MlswShellExecRequestInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-shell.interface";
import { MlswSqlExecRequestInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-sql.interface";
import { MlswArgusControlRequestInterface, MlswArgusInputRequestInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-argus.interface";
import { MlswModulesWriteRequestInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-modules.interface";
import { MlswOtaUpdateRequestInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-ota-update.interface";
import {
    MlswArgusControlResponse,
    MlswArgusInputResponse,
    MlswResetResponse,
    MlswSettingsReadResponse,
    MlswSettingsWriteResponse,
    MlswShellExecResponse,
    MlswSqlExecResponse,
    MlswStatusReadResponse,
    MlswModulesWriteResponse,
    MlswOtaUpdateResponse,
} from "./types/mlsw-procedure-response.interface";

/**
 * Device-procedures do MLSW (CONTRATO_MLSW §2): o ews008 pede aqui, o ews033
 * publica em `atrio/{serialNumber}/procedure` e devolve a resposta do device.
 *
 * Um método por procedure, como no `iot-caller` dos devices de condomínio.
 *
 * Timeouts: a regra do contrato (§1.6) é timeout do barramento = timeout do
 * procedure + 10 s, senão o ec016 estoura antes de o device responder.
 * Procedure genérico são 30 s (40 s aqui), `shell-exec` são 60 s (70 s aqui) e
 * os dois resets são 10 s (20 s aqui), porque respondem 202 e só então
 * reiniciam.
 */
@Injectable()
export class BusMlswIotCallerService {

    private readonly logger = new Logger(BusMlswIotCallerService.name);

    /** procedure genérico: 30 s no device + 10 s */
    private static readonly TIMEOUT_DEFAULT = 40000;

    /** shell: 60 s no device + 10 s */
    private static readonly TIMEOUT_SHELL = 70000;

    /** reset: 10 s no device + 10 s */
    private static readonly TIMEOUT_RESET = 20000;

    /** presença: consulta ao EMQX, sem device no caminho */
    private static readonly TIMEOUT_PRESENCE = 5000;

    constructor(
        @Inject(MessageBusClients.busEws033Client)
        private readonly client: ClientProxy
    ) { }

    async readStatus(data: MlswStatusReadRequestInterface): Promise<MlswStatusReadResponse> {

        return this.call(
            MessageBusServicesName.ews033_mlswStatusRead, data,
            BusMlswIotCallerService.TIMEOUT_DEFAULT,
            'Falha ao ler o status do MLSW'
        );
    }

    async resetApp(data: MlswProcedureRequestInterface): Promise<MlswResetResponse> {

        return this.call(
            MessageBusServicesName.ews033_mlswResetApp, data,
            BusMlswIotCallerService.TIMEOUT_RESET,
            'Falha ao reiniciar o app do MLSW'
        );
    }

    async resetAndroid(data: MlswProcedureRequestInterface): Promise<MlswResetResponse> {

        return this.call(
            MessageBusServicesName.ews033_mlswResetAndroid, data,
            BusMlswIotCallerService.TIMEOUT_RESET,
            'Falha ao reiniciar o android do MLSW'
        );
    }

    async readSettings(data: MlswSettingsReadRequestInterface): Promise<MlswSettingsReadResponse> {

        return this.call(
            MessageBusServicesName.ews033_mlswSettingsRead, data,
            BusMlswIotCallerService.TIMEOUT_DEFAULT,
            'Falha ao ler as settings do MLSW'
        );
    }

    async writeSettings(data: MlswSettingsWriteRequestInterface): Promise<MlswSettingsWriteResponse> {

        return this.call(
            MessageBusServicesName.ews033_mlswSettingsWrite, data,
            BusMlswIotCallerService.TIMEOUT_DEFAULT,
            'Falha ao gravar as settings do MLSW'
        );
    }

    async execShell(data: MlswShellExecRequestInterface): Promise<MlswShellExecResponse> {

        return this.call(
            MessageBusServicesName.ews033_mlswShellExec, data,
            BusMlswIotCallerService.TIMEOUT_SHELL,
            'Falha ao executar comando de shell no MLSW'
        );
    }

    async execSql(data: MlswSqlExecRequestInterface): Promise<MlswSqlExecResponse> {

        return this.call(
            MessageBusServicesName.ews033_mlswSqlExec, data,
            BusMlswIotCallerService.TIMEOUT_DEFAULT,
            'Falha ao executar SQL no MLSW'
        );
    }

    async argusControl(data: MlswArgusControlRequestInterface): Promise<MlswArgusControlResponse> {

        return this.call(
            MessageBusServicesName.ews033_mlswArgusControl, data,
            BusMlswIotCallerService.TIMEOUT_DEFAULT,
            'Falha ao ligar/desligar o painel remoto do MLSW'
        );
    }

    /**
     * Empurra a grade de módulos e boxes ao equipamento (§2.7).
     *
     * A grade é escrita uma vez: o device recusa com 400 se já tiver uma, e a
     * reconfiguração passa por apagar a configuração no próprio equipamento.
     */
    async writeModules(data: MlswModulesWriteRequestInterface): Promise<MlswModulesWriteResponse> {

        return this.call(
            MessageBusServicesName.ews033_mlswModulesWrite, data,
            BusMlswIotCallerService.TIMEOUT_DEFAULT,
            'Falha ao gravar a grade de boxes do MLSW'
        );
    }

    /**
     * Manda o equipamento se atualizar (§2.8).
     *
     * Quem chama é o executor de campanha do ews023, não o ews008: é o único
     * device-procedure do MLSW que nasce fora do Painel de Controle. O device
     * responde 202 assim que agenda — o download e a instalação vêm depois, e
     * chegam pela trilha (`ota-step`), não por esta resposta.
     */
    async notifyOtaUpdate(data: MlswOtaUpdateRequestInterface): Promise<MlswOtaUpdateResponse> {

        return this.call(
            MessageBusServicesName.ews033_mlswOtaUpdate, data,
            BusMlswIotCallerService.TIMEOUT_DEFAULT,
            'Falha ao notificar a atualizacao do MLSW'
        );
    }

    async argusInput(data: MlswArgusInputRequestInterface): Promise<MlswArgusInputResponse> {

        return this.call(
            MessageBusServicesName.ews033_mlswArgusInput, data,
            BusMlswIotCallerService.TIMEOUT_DEFAULT,
            'Falha ao injetar toque no MLSW'
        );
    }

    /**
     * Quem está conectado ao broker agora, por serial.
     *
     * É a metade "rede" do online da F3: o keepalive diz que a aplicação está
     * viva, e isto diz que o equipamento está no broker. Separados, os dois
     * distinguem rede caída de app parado — que é a informação que decide se
     * alguém precisa ir até o equipamento.
     *
     * Falha vira mapa vazio: o painel mostra "sem informação de presença" em vez
     * de dizer que o parque inteiro caiu porque o EMQX não respondeu.
     */
    async readPresence(serialNumbers: string[]): Promise<Record<string, boolean>> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews033_mlswPresenceRead },
                    { serialNumbers }
                ).pipe(timeout(BusMlswIotCallerService.TIMEOUT_PRESENCE)),
                { defaultValue: undefined }
            );

            return response?.payload ?? {};

        } catch (error) {

            this.logger.error(`Falha ao ler a presença do MLSW -> ${JSON.stringify(error)}`);

            return {};
        }
    }

    /**
     * Envia o pedido ao ews033 e normaliza a resposta. Erro do barramento vira
     * `MessageBusResponseCode.Error` em vez de exceção: quem chama é um endpoint
     * de operação, e "não consegui falar com o equipamento" é resultado, não
     * falha de programa.
     */
    private async call<T extends MessageBusResponse>(cmd: string, data: any,
                                                     timeoutMs: number,
                                                     errorMsg: string): Promise<T> {

        try {

            const result = await firstValueFrom(
                this.client.send({ cmd }, data).pipe(timeout(timeoutMs)),
                { defaultValue: undefined }
            );

            return {
                code: result?.code ?? MessageBusResponseCode.Error,
                message: result?.message ?? '',
                payload: result?.payload,
            } as T;

        } catch (error) {

            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return {
                code: MessageBusResponseCode.Error,
                message: errorMsg,
            } as T;
        }
    }
}
