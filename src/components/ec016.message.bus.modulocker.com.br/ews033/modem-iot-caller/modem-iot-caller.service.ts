import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "../../message-bus-response.interface";
import {
    ModemProcedureRequestInterface,
    ModemRpcForwardRequestInterface
} from "src/components/ec010.types.modulocker.com.br/modem/modem-procedure.interface";
import {
    ModemDiagnosticsReadResponse,
    ModemPdpRecreateResponse,
    ModemRebootResponse,
    ModemRpcForwardResponse,
    ModemStatusReadResponse,
    ModemOtaUpdateResponse,
    ModemSettingsRefetchResponse,
    ModemIdentifyResponse,
    ModemResetPulseResponse,
} from "./types/modem-procedure-response.interface";
import { ModemOtaUpdateRequestInterface } from "src/components/ec010.types.modulocker.com.br/modem/modem-ota-update.interface";
import { ModemResetPulseRequestInterface } from "src/components/ec010.types.modulocker.com.br/modem/modem-reset-pulse.interface";

/**
 * Acoes sobre o modem: o ews045 pede aqui, o ews033 publica em
 * `atrio/{serialNumber}/procedure` e devolve a resposta do aparelho.
 *
 * Timeout do barramento = timeout da procedure no atrio (30 s) mais 10 s, senao
 * o ec016 estoura antes de o aparelho responder. O reboot foge da regra porque
 * o agente responde 202 e so entao reinicia.
 */
@Injectable()
export class BusModemIotCallerService {

    private readonly logger = new Logger(BusModemIotCallerService.name);

    /** procedure generica: 30 s no aparelho + 10 s */
    private static readonly TIMEOUT_DEFAULT = 40000;

    /** reboot: responde 202 antes de reiniciar */
    private static readonly TIMEOUT_REBOOT = 20000;

    constructor(
        @Inject(MessageBusClients.busEws033Client)
        private readonly client: ClientProxy
    ) { }

    async forwardRpc(data: ModemRpcForwardRequestInterface): Promise<ModemRpcForwardResponse> {

        return this.call(
            MessageBusServicesName.ews033_modemRpcForward, data,
            BusModemIotCallerService.TIMEOUT_DEFAULT,
            'Falha ao repassar a chamada RPC ao modem'
        );
    }

    async readStatus(data: ModemProcedureRequestInterface): Promise<ModemStatusReadResponse> {

        return this.call(
            MessageBusServicesName.ews033_modemStatusRead, data,
            BusModemIotCallerService.TIMEOUT_DEFAULT,
            'Falha ao ler o status do modem'
        );
    }

    async readDiagnostics(data: ModemProcedureRequestInterface): Promise<ModemDiagnosticsReadResponse> {

        return this.call(
            MessageBusServicesName.ews033_modemDiagnosticsRead, data,
            BusModemIotCallerService.TIMEOUT_DEFAULT,
            'Falha ao ler o diagnostico do modem'
        );
    }

    async recreatePdp(data: ModemProcedureRequestInterface): Promise<ModemPdpRecreateResponse> {

        return this.call(
            MessageBusServicesName.ews033_modemPdpRecreate, data,
            BusModemIotCallerService.TIMEOUT_DEFAULT,
            'Falha ao rediscar o contexto de dados do modem'
        );
    }

    /**
     * Manda o aparelho se atualizar.
     *
     * O agente responde assim que **decide**, nao quando termina: o download e a troca do
     * binario acontecem depois, uma fatia por tick do laco principal, e o progresso volta
     * pela trilha `ota-step`. Por isso o timeout aqui e' o do procedure comum, e nao um
     * tempo de download.
     */
    async otaUpdate(data: ModemOtaUpdateRequestInterface): Promise<ModemOtaUpdateResponse> {

        return this.call(
            MessageBusServicesName.ews033_modemOtaUpdate, data,
            BusModemIotCallerService.TIMEOUT_DEFAULT,
            'Falha ao notificar a atualizacao do modem'
        );
    }

    /**
     * Avisa o aparelho de que ha settings novas.
     *
     * O valor nao vai aqui: o agente busca tudo no endpoint publico com o token dele. Esta
     * chamada e' o aviso, e nao um segundo canal de configuracao -- dois caminhos abririam
     * divergencia entre o que o banco diz e o que o aparelho tem.
     */
    async settingsRefetch(data: ModemProcedureRequestInterface): Promise<ModemSettingsRefetchResponse> {

        return this.call(
            MessageBusServicesName.ews033_modemSettingsRefetch, data,
            BusModemIotCallerService.TIMEOUT_DEFAULT,
            'Falha ao avisar o modem das settings novas'
        );
    }

    async identify(data: ModemProcedureRequestInterface): Promise<ModemIdentifyResponse> {

        return this.call(
            MessageBusServicesName.ews033_modemIdentify, data,
            BusModemIotCallerService.TIMEOUT_DEFAULT,
            'Falha ao pedir ao modem que se identifique'
        );
    }

    async resetPulse(data: ModemResetPulseRequestInterface): Promise<ModemResetPulseResponse> {

        return this.call(
            MessageBusServicesName.ews033_modemResetPulse, data,
            BusModemIotCallerService.TIMEOUT_DEFAULT,
            'Falha ao pedir ao modem o pulso de reset'
        );
    }

    async reboot(data: ModemProcedureRequestInterface): Promise<ModemRebootResponse> {

        return this.call(
            MessageBusServicesName.ews033_modemReboot, data,
            BusModemIotCallerService.TIMEOUT_REBOOT,
            'Falha ao reiniciar o modem'
        );
    }

    /**
     * Envia o pedido ao ews033 e normaliza a resposta. Erro do barramento vira
     * `MessageBusResponseCode.Error` em vez de excecao: quem chama e' um endpoint
     * de operacao, e "nao consegui falar com o aparelho" e' resultado, nao falha
     * de programa.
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
