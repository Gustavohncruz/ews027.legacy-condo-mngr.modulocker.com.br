import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';
export declare class MessabusService {
    private readonly deviceConnection;
    constructor(deviceConnection: AmqpConnection);
    publish(exchange: string, routing_key: string, message: any): Promise<void>;
    remoteProcedureCall(exchange: string, routing_key: string, body: any, timeout?: number): Promise<any>;
}
