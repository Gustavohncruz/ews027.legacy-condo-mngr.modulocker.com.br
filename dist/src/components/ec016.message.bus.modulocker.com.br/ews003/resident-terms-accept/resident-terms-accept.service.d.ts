import { ClientProxy } from "@nestjs/microservices";
import { WppResidentTermsAcceptReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-resident-terms-accept-request.interface";
export declare class BusResidentTermsAcceptService {
    private readonly client;
    constructor(client: ClientProxy);
    sendResidentTermsAccept(data: WppResidentTermsAcceptReqInterface): Promise<boolean>;
}
