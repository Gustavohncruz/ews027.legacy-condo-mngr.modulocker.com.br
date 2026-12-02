import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusResponseCode } from "../../message-bus-response.interface";
import { UsuarioInsertInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/user/usuario.interface";
import { UsuarioUpdateInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/user/usuarioUpdate.interface";
import { UsuarioRetornoInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/user/usuario-retorno.interface";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { UserEnsureByPhoneRequest } from "./user-identity.interface";

@Injectable()
export class BusDelphiUserService {

    constructor(
        @Inject(MessageBusClients.busEws027Client)
        private readonly client: ClientProxy
    ) { }    

    /**
     * O `MLUSUARIO.IDUSUARIO` do telefone, criando a linha quando ainda nao ha.
     *
     * E a identidade do morador no contrato do app: o numero que o app carrega
     * e o do legado, nas duas plataformas. Sem esta ponte o mesmo inteiro seria
     * duas pessoas diferentes, uma de cada lado.
     */
    async ensureUserByPhone(data: UserEnsureByPhoneRequest): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_userEnsureByPhone },
                    data
                ).pipe(timeout(15000)),
            );

        } catch (error) {

            const errorMsg = 'Falha ao obter a identidade do morador no legado';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return { code: MessageBusResponseCode.Error, message: errorMsg };
        }
    }

    async createUser(data: UsuarioInsertInterface): Promise<MessageBusResponse<UsuarioRetornoInterface>> {
        
        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_userInsert },
                    data
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao criar o Usuário';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return {
                code: MessageBusResponseCode.Error,
                message: errorMsg
            };
        }
    }
    
    async updateUser(data: UsuarioUpdateInterface): Promise<MessageBusResponse<UsuarioRetornoInterface>> {
        
        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews027_userUpdate },
                    data
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao atualizar o Usuário';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);

            return {
                code: MessageBusResponseCode.Error,
                message: errorMsg
            };
        }
    }
}