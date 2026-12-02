import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { WppEnrollResidentReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-enroll-resident-request.interface";

/**
 * @description Cliente de saída para a mensagem de registro de destinatário de
 * encomendas (enroll-resident). Exposto pelo ews003 (notify) no barramento wpp
 * para que os demais serviços do mesh disparem o convite de cadastro.
 */
@Injectable()
export class BusEnrollResidentService {

    constructor(
        @Inject(MessageBusClients.busWppClient)
        private readonly client: ClientProxy
    ) {}

    /**
     * @description Solicita ao ews003 o envio da mensagem de registro de
     * destinatário. Retorna true quando a mensagem foi enfileirada com sucesso.
     */
    async sendEnrollResident(data: WppEnrollResidentReqInterface): Promise<boolean> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews003_enrollResident },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            const errorMsg = 'Erro ao enviar mensagem de registro de destinatário no Whatsapp Service';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusEnrollResidentService');
            throw new Error(errorMsg);
        }
    }
}
