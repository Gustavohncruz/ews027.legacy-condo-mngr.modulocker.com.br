import { ClientProxy } from "@nestjs/microservices";
import { UsuarioInsertInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/user/usuario.interface";
import { UsuarioUpdateInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/user/usuarioUpdate.interface";
import { UsuarioRetornoInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/user/usuario-retorno.interface";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { UserEnsureByPhoneRequest } from "./user-identity.interface";
export declare class BusDelphiUserService {
    private readonly client;
    constructor(client: ClientProxy);
    ensureUserByPhone(data: UserEnsureByPhoneRequest): Promise<MessageBusResponse>;
    createUser(data: UsuarioInsertInterface): Promise<MessageBusResponse<UsuarioRetornoInterface>>;
    updateUser(data: UsuarioUpdateInterface): Promise<MessageBusResponse<UsuarioRetornoInterface>>;
}
