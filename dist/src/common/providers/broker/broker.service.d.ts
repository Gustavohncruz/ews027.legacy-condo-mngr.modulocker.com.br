import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';
export declare class BrokerService {
    private readonly deviceConnection;
    private readonly serviceConnection;
    constructor(deviceConnection: AmqpConnection, serviceConnection: AmqpConnection);
    publish(exchange: string, routing_key: string, message: any): Promise<void>;
    remoteProcedureCall(exchange: string, routing_key: string, body: any, timeout?: number): Promise<any>;
}
