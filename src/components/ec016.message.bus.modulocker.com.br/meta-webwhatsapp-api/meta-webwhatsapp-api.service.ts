import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../message-bus-services";
import { firstValueFrom, timeout } from "rxjs";
import { MetaWebWhatsappInstance, MetaWebWhatsappSendedMessage, MetaWebWhatsappTextMessage } from "src/components/ec010.types.modulocker.com.br/meta-webwhatsapp-api/meta-webwhatsapp-api.interface";

export interface ReportEnvelopInterface {
    data: any[];
    info: {
        limit: number;
        offset: number;
        size: number;
        total: number;
    }
}

@Injectable()
export class BusMetaWebwhatsappService {

    constructor(
        @Inject(MessageBusClients.busEws032Client)
        private readonly client: ClientProxy
    ) {}

    /**
     * @brief retorna as instâncias de whatsapp disponiveis para 
     * @returns 
     */
    async instances(): Promise<MetaWebWhatsappInstance[]> {

        try {

            const response :ReportEnvelopInterface  = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.metaInstances },
                    {}
                ).pipe(timeout(10000))
            );

            if(response && response.info?.size > 0) {

                const instances: MetaWebWhatsappInstance[] = response.data.map((res)=>{

                    return {
                        phone: res.phone,
                        instance: res.instance,
                        description: "",
                        isConnected: res.isConnected,
                    }
                });

                return instances;
            }
            
            return;

        } catch(err) {

            Logger.error(`Falha ao obter os dados das instâncias de whatsapp ` + JSON.stringify(err));
            throw new Error(`Falha ao obter as instâncias de whatsapp`);
        }
    }

    /**
     * @brief envia uma mensagem de texto por meio de uma instância de webwhatsapp
     * @param message 
     * @returns 
     */
    async sendText(message: MetaWebWhatsappTextMessage): Promise<MetaWebWhatsappSendedMessage>  {
        
        try {

                const response  = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.metaSendText },
                    message
                ).pipe(timeout(10000))
            );

            return response;

        } catch(err) {
            Logger.error(`Falha ao obter os dados das instâncias de whatsapp ` + JSON.stringify(err));
            throw new Error(`Falha ao obter as instâncias de whatsapp`);
        }        
    } 
}