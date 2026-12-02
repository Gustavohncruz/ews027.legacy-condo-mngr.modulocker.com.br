import { ClientProxy } from "@nestjs/microservices";
import { WppTerminalDoorOpenTokenReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-terminal-door-open-token-request.interface";
export declare class BusTerminalDoorOpenTokenService {
    private readonly client;
    constructor(client: ClientProxy);
    sendTerminalDoorOpenToken(data: WppTerminalDoorOpenTokenReqInterface): Promise<boolean>;
}
