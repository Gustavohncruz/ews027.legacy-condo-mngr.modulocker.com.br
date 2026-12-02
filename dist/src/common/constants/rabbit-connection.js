"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rabbitRpcErrorHandler = exports.rabbitConnectionManagerOptions = exports.RABBIT_HEARTBEAT_SECONDS = void 0;
const common_1 = require("@nestjs/common");
const nestjs_rabbitmq_1 = require("@golevelup/nestjs-rabbitmq");
exports.RABBIT_HEARTBEAT_SECONDS = 30;
exports.rabbitConnectionManagerOptions = { heartbeatIntervalInSeconds: exports.RABBIT_HEARTBEAT_SECONDS };
const rabbitRpcErrorHandler = (channel, msg, error) => {
    const message = error instanceof Error ? error.message : JSON.stringify(error);
    common_1.Logger.error(`Falha no RPC ${msg.fields.exchange}/${msg.fields.routingKey} -> ${message}`, error?.stack, 'RabbitRPC');
    try {
        (0, nestjs_rabbitmq_1.defaultNackErrorHandler)(channel, msg, error);
    }
    catch (nackError) {
        common_1.Logger.warn(`Sem nack da mensagem: ${nackError instanceof Error ? nackError.message : nackError}`, 'RabbitRPC');
    }
};
exports.rabbitRpcErrorHandler = rabbitRpcErrorHandler;
//# sourceMappingURL=rabbit-connection.js.map