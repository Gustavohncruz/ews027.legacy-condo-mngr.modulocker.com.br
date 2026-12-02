import { Logger } from "@nestjs/common";
import { defaultNackErrorHandler, MessageErrorHandler } from "@golevelup/nestjs-rabbitmq";

/** O padrão da biblioteca é 5s: um pico de CPU mais longo que isso derruba todas as conexões. */
export const RABBIT_HEARTBEAT_SECONDS = 30;

export const rabbitConnectionManagerOptions = { heartbeatIntervalInSeconds: RABBIT_HEARTBEAT_SECONDS };

/**
 * Registra o erro real e descarta a mensagem. Na queda da conexão o canal já
 * está fechado: o `nack` falha, e o broker reentrega a mensagem sozinho.
 */
export const rabbitRpcErrorHandler: MessageErrorHandler = (channel, msg, error) => {

    const message = error instanceof Error ? error.message : JSON.stringify(error);

    Logger.error(`Falha no RPC ${msg.fields.exchange}/${msg.fields.routingKey} -> ${message}`, error?.stack, 'RabbitRPC');

    try {
        defaultNackErrorHandler(channel, msg, error);
    } catch (nackError) {
        Logger.warn(`Sem nack da mensagem: ${nackError instanceof Error ? nackError.message : nackError}`, 'RabbitRPC');
    }
};
