import { ClientProxy } from "@nestjs/microservices";
import { NotifMcmInsertInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/notifMcm/notifMcm-insert.interface";
export declare class BusNotifMcmService {
    private readonly client;
    constructor(client: ClientProxy);
    insertNotifMcm(notifMcm: NotifMcmInsertInterface): Promise<any>;
}
