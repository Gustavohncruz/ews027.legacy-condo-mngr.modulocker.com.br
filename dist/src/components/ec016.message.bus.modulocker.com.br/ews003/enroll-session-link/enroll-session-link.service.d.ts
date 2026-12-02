import { ClientProxy } from "@nestjs/microservices";
import { WppEnrollSessionLinkReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-enroll-session-link-request.interface";
export declare class BusEnrollSessionLinkService {
    private readonly client;
    constructor(client: ClientProxy);
    sendEnrollSessionLink(data: WppEnrollSessionLinkReqInterface): Promise<boolean>;
}
