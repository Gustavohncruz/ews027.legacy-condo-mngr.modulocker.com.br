export interface amqpRequest {
    exchange: string;
    routingKey: string;
    payload: any;    
}