import { Inject, Injectable, Logger } from "@nestjs/common";
import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';

@Injectable()
export class BrokerService {

    constructor(        
        @Inject('AMQP_CONNECTION_DEVICES') private readonly deviceConnection: AmqpConnection,
        @Inject('AMQP_CONNECTION_SERVICES') private readonly serviceConnection: AmqpConnection
    ) {
    }

    /**
     * @brief publica uma mensagem em uma determinada fila via 
     * @param exchange 
     * @param routing_key 
     * @param message 
     */
    async publish( exchange: string, routing_key: string, message: any): Promise<void> {

        this.serviceConnection.publish(exchange, routing_key, message);
    }

    /**
     * 
     * @param exchange 
     * @param routing_key 
     * @param body 
     * @param timeout 
     * @returns 
     */
    async remoteProcedureCall(exchange: string, routing_key: string, body: any, timeout: number = 600000): Promise<any> {

        try {

            return await this.serviceConnection.request({
                exchange: exchange,
                routingKey: routing_key,
                payload: body,
                timeout,                
            })

        } catch(err) {

            Logger.debug('rpc call exception:' + err);            
            throw err;            
        }
    }
}