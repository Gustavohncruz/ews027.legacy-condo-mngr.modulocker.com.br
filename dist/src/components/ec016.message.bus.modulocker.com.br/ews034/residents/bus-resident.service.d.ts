import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { ResidentCreateReqInterface } from "src/components/ec010.types.modulocker.com.br/ews034/resident/resident-create-req.interface";
import { ResidentUpdateReqInterface } from "src/components/ec010.types.modulocker.com.br/ews034/resident/resident-update-req.interface";
import { ResidentAccountByPhoneRequest } from "./resident-account.interface";
export declare class Bus034ResidentService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    createReseident(data: ResidentCreateReqInterface): Promise<MessageBusResponse>;
    updateReseident(data: ResidentUpdateReqInterface): Promise<MessageBusResponse>;
    getResident(id: string, serialNumber: string): Promise<MessageBusResponse>;
    accountByPhone(request: ResidentAccountByPhoneRequest): Promise<MessageBusResponse>;
}
