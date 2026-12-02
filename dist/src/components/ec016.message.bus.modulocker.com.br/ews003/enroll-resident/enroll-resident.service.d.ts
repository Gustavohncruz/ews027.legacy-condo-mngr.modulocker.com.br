import { ClientProxy } from "@nestjs/microservices";
import { WppEnrollResidentReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-enroll-resident-request.interface";
export declare class BusEnrollResidentService {
    private readonly client;
    constructor(client: ClientProxy);
    sendEnrollResident(data: WppEnrollResidentReqInterface): Promise<boolean>;
}
