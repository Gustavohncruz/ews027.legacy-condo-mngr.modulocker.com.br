import { UserService } from "src/common/services/delphi/user/user.service";
import { UsuarioInsertDTO } from "./types/usuario.dto";
import { UsuarioUpdateDTO } from "./types/usuarioUpdate.dto";
export declare class UserController {
    private readonly userService;
    constructor(userService: UserService);
    handleInsertUser(dto: UsuarioInsertDTO): Promise<import("../../../components/ec010.types.modulocker.com.br/ews027/delphi/user/usuario-retorno.interface").UsuarioRetornoInterface>;
    handleUpdateUser(dto: UsuarioUpdateDTO): Promise<import("../../../components/ec010.types.modulocker.com.br/ews027/delphi/user/usuario-retorno.interface").UsuarioRetornoInterface>;
    importUser(uuidInstall: string): Promise<void>;
}
