import { MessageBusResponse } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";
import { UserService } from 'src/common/services/delphi/user/user.service';
import { UserIdentityService } from 'src/common/services/delphi/user/user-identity.service';
import { UserEnsureByPhoneRequest } from "src/components/ec016.message.bus.modulocker.com.br/ews027/user/user-identity.interface";
import { UsuarioInsertInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/user/usuario.interface";
import { UsuarioUpdateInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/user/usuarioUpdate.interface";
import { UsuarioRetornoInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/user/usuario-retorno.interface";
export declare class BusUserController {
    private readonly userService;
    private readonly userIdentityService;
    constructor(userService: UserService, userIdentityService: UserIdentityService);
    handleEnsureByPhone(data: UserEnsureByPhoneRequest): Promise<MessageBusResponse>;
    handleInsertUser(data: UsuarioInsertInterface): Promise<MessageBusResponse<UsuarioRetornoInterface>>;
    handleUpdateUser(data: UsuarioUpdateInterface): Promise<MessageBusResponse<UsuarioRetornoInterface>>;
    importUser(uuidInstall: string): Promise<MessageBusResponse>;
}
