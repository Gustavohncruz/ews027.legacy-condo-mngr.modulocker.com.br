import { MessageErrorHandler } from "@golevelup/nestjs-rabbitmq";
export declare const RABBIT_HEARTBEAT_SECONDS = 30;
export declare const rabbitConnectionManagerOptions: {
    heartbeatIntervalInSeconds: number;
};
export declare const rabbitRpcErrorHandler: MessageErrorHandler;
