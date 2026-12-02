import { MessageBusServicesName } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-services";
import { MessagePattern } from "@nestjs/microservices";
import { Controller, Logger } from "@nestjs/common";
import { MessageBusResponse, MessageBusResponseCode } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";
import { UserService } from 'src/common/services/delphi/user/user.service';
import { UserIdentityService } from 'src/common/services/delphi/user/user-identity.service';
import { UserEnsureByPhoneRequest } from "src/components/ec016.message.bus.modulocker.com.br/ews027/user/user-identity.interface";
import { UsuarioInsertInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/user/usuario.interface";
import { UsuarioUpdateInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/user/usuarioUpdate.interface";
import { UsuarioRetornoInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/user/usuario-retorno.interface";

@Controller()
export class BusUserController {

    constructor(
        private readonly userService: UserService,
        private readonly userIdentityService: UserIdentityService,
    ) { }

    /**
     * O `IDUSUARIO` do telefone, criando a linha quando ainda nao ha.
     *
     * E a identidade do morador no contrato do app: o numero que o app carrega
     * e o do legado, venha ele de onde vier. Quem pergunta e o ews034, para o
     * morador que nasce nele — e por isso aqui nao ha vinculo com modulocker
     * nenhum: a pessoa pode nao ter condominio no legado.
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_userEnsureByPhone })
    async handleEnsureByPhone(data: UserEnsureByPhoneRequest): Promise<MessageBusResponse> {

        try {

            const payload = await this.userIdentityService.ensureByPhone(data);

            return {
                code: MessageBusResponseCode.Ok,
                message: payload.reused ? 'Morador ja existia no legado' : 'Morador criado no legado',
                payload,
            };

        } catch (error) {

            const message = error instanceof Error ? error.message : 'Falha ao garantir o morador no legado';

            Logger.error(`Ensure by phone erro -> ${message}`);

            return { code: MessageBusResponseCode.Error, message };
        }
    }
        
    @MessagePattern({ cmd: MessageBusServicesName.ews027_userInsert })
    async handleInsertUser(data: UsuarioInsertInterface): Promise<MessageBusResponse<UsuarioRetornoInterface>> {
        Logger.debug('Insert user payload -> ' + JSON.stringify(data, undefined, 2));
        let response: MessageBusResponse<UsuarioRetornoInterface> = {
            code: MessageBusResponseCode.Ok,
            message: "Usuário criado"
        };

        try {

            const modulocker = await this.userService.insertUserCondo(data);
            response.payload = modulocker;
            Logger.debug('Insert user response -> ' + JSON.stringify(data, undefined, 2));
            return response;

        } catch (error) {

            response.code = MessageBusResponseCode.Error;
            response.message = 'Falha ao criar Usuário'
            Logger.debug('Insert user erro -> ' + JSON.stringify(response, undefined, 2));

            return response;
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_userUpdate })
    async handleUpdateUser(data: UsuarioUpdateInterface): Promise<MessageBusResponse<UsuarioRetornoInterface>> {
        Logger.debug('Update user payload -> ' + JSON.stringify(data, undefined, 2));
        
        let response: MessageBusResponse<UsuarioRetornoInterface> = {
            code: MessageBusResponseCode.Ok,
            message: ""
        };

        try {

            const modulocker = await this.userService.updateUserCondo(data);
            response.payload = modulocker;
            Logger.debug('Update user response -> ' + JSON.stringify(response, undefined, 2));
            return response;

        } catch (error: unknown) {            
            const errorMessage = error instanceof Error ? error.message : String(error);

            response.code = MessageBusResponseCode.Error;
            response.message = `Falha ao editar Usuário: ${errorMessage}`;

            Logger.debug('Update user erro -> ' + JSON.stringify(response, undefined, 2));
            return response;
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_userImport })
    async importUser(uuidInstall: string): Promise<MessageBusResponse> {
        Logger.debug(`Import User Payload -> uuidInstall: ${uuidInstall}`);
        
        let response: MessageBusResponse = {
            code: MessageBusResponseCode.Ok,
            message: "Usuários importados"
        };

        try {
            await this.userService.importUser(uuidInstall);
            
            Logger.debug(`Import user uuidInstall: ${uuidInstall} response -> ${JSON.stringify(response, undefined, 2)}`);
            return response;

        } catch (error) {

            response.code = MessageBusResponseCode.Error;
            response.message = 'Falha ao importar Usuários'
            Logger.debug(`Import user uuidInstall: ${uuidInstall} erro -> ${JSON.stringify(response, undefined, 2)}`);

            return response;
        }
    }
}