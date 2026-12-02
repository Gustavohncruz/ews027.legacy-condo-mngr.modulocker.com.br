/**
 * Um evento de conexao do modem no broker, como o EMQX o publica em
 * `$SYS/brokers/<no>/clients/<clientid>/connected|disconnected`.
 *
 * O `connectedAt` identifica a sessao: vem nos dois eventos, e e' por ele que a
 * desconexao encontra a conexao que ela encerra.
 */
export interface ModemBrokerEventWriteRequestInterface {
    serialNumber: string;
    kind: 'connected' | 'disconnected';
    /** Instante do evento no broker, ISO 8601. */
    at: string;
    /** Inicio da sessao no broker, ISO 8601. */
    connectedAt?: string;
    /** Motivo da desconexao no vocabulario do EMQX (`normal`, `keepalive_timeout`, `takenover`...). */
    reason?: string;
    ipAddress?: string;
    /** Intervalo de keepalive MQTT que o aparelho declarou no CONNECT, em segundos. */
    keepaliveS?: number;
}
