import { ClientProxy } from "@nestjs/microservices";
import { MetaWebWhatsappInstance, MetaWebWhatsappSendedMessage, MetaWebWhatsappTextMessage } from "src/components/ec010.types.modulocker.com.br/meta-webwhatsapp-api/meta-webwhatsapp-api.interface";
export interface ReportEnvelopInterface {
    data: any[];
    info: {
        limit: number;
        offset: number;
        size: number;
        total: number;
    };
}
export declare class BusMetaWebwhatsappService {
    private readonly client;
    constructor(client: ClientProxy);
    instances(): Promise<MetaWebWhatsappInstance[]>;
    sendText(message: MetaWebWhatsappTextMessage): Promise<MetaWebWhatsappSendedMessage>;
}
