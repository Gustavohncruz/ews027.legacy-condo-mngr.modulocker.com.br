import { ClientProxy } from "@nestjs/microservices";
import { WppVSInviteRequestInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/volt-station/wpp-invite-request.interface";
export declare class BusVsWppMessageService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    sendVsManagerInvite(data: WppVSInviteRequestInterface): Promise<boolean>;
}
