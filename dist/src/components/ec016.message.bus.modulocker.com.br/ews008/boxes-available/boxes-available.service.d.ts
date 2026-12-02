import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { IBoxesAvailableCacheGetRequest, IBoxesAvailableGetByCondoRequest } from "src/components/ec010.types.modulocker.com.br/ews008/boxes-available/boxes-available-req.interface";
export declare class BusBoxesAvailableService {
    private readonly client;
    constructor(client: ClientProxy);
    getFromCache(data: IBoxesAvailableCacheGetRequest): Promise<MessageBusResponse>;
    getByCondo(data: IBoxesAvailableGetByCondoRequest): Promise<MessageBusResponse>;
}
