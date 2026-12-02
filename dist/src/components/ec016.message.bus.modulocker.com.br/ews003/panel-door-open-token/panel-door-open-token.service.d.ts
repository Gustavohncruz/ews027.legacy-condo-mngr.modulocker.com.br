import { ClientProxy } from "@nestjs/microservices";
import { WppPanelDoorOpenTokenReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-panel-door-open-token-request.interface";
export declare class BusPanelDoorOpenTokenService {
    private readonly client;
    constructor(client: ClientProxy);
    sendPanelDoorOpenToken(data: WppPanelDoorOpenTokenReqInterface): Promise<boolean>;
}
