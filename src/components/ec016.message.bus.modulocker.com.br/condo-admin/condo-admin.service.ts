import { Injectable, Inject, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../message-bus-services";
import { CondoAdminCreateInterface, CondoAdminInfo } from "src/components/ec010.types.modulocker.com.br/condo-admin/condo-admin.interface";
import { firstValueFrom, timeout } from "rxjs";


@Injectable()
export class BusCondoAdmin {

    constructor(
        @Inject(MessageBusClients.busUserClient)
        private readonly client: ClientProxy
    ) { }

    /**
     * @brief cria um novo administrador no cadastro de usuários do sistema
     * @param data 
     * @returns 
     */
    async createAdmin(data: CondoAdminCreateInterface): Promise<{ id: string }> {
        
        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.condoAdminCreate },
                    data,
                ).pipe(timeout(10000))
            );

            return response;

        } catch (error) {

            Logger.error(`Falha ao criar um administrador -> ` + JSON.stringify(data));
            throw new Error(`Falha ao criar um administrador`);
        }
    }

    /**
     * @brief consulta um administrador pelo telefone
     * @param phone 
     */
    async findAdmin(phone: string): Promise<CondoAdminInfo> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.condoAdminFind },
                    phone,
                ).pipe(timeout(10000))
            );

            return response;

        } catch (error) {

            Logger.error(`Falha ao buscar o usuário do telefone -> ` + JSON.stringify(phone));
            throw new Error(`Falha ao buscar os dados de um administrador administrador`);
        }
    }
}