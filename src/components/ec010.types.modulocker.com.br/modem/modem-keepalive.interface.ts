import { ModemIotNotifyInterface } from "./modem-iot-notify.interface";

/**
 * Keepalive do modem (`modem-keepalive`), intervalo padrao de 60 s.
 *
 * Sem fila e sem retry no aparelho: keepalive atrasado nao vale nada, vale o
 * proximo. Nao e a fonte de online/offline — isso e o status retido com LWT —,
 * e a prova de que o agente esta vivo.
 */
export interface ModemKeepalivePayloadInterface {
    agentVersion: string;
    wanUp: boolean;

    /**
     * Identificacao da celula servidora, crua, como o `ubus call cm get_eng_info` do aparelho
     * devolveu — achatada numa linha pelo agente, sem parser.
     *
     * Vai crua de proposito: a grafia das chaves do fabricante nunca foi levantada numa
     * unidade, e parser no aparelho daria campo silenciosamente zerado, pior que campo
     * ausente. Quem traduz celula em latitude e longitude e o ews045, que assim se conserta
     * sem atualizar a frota.
     *
     * Ausente na maior parte dos keepalives: o agente manda na primeira leitura boa depois do
     * boot e dai a cada `CELL_REFRESH_S` (padrao de uma hora).
     */
    cellRaw?: string;
}

export type ModemKeepaliveWriteRequestInterface = ModemIotNotifyInterface<ModemKeepalivePayloadInterface>;
