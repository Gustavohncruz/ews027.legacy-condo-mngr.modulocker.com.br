import { IAuthUser } from "src/components/ec011.services-auth.modulocker.com.br/interfaces/IAuthUser.interface";
import { CondoAdminLegacyUserService } from "src/common/services/delphi/condo-admin/condo-admin-legacy-user.service";
import { CondoAdminLegacyUserDto } from "./types/condo-admin-legacy-user.dto";
import { CreateUsuarioDto, FilterUsuarioDto, UpdateUsuarioDto } from "../frontend-cad-user/type/frontend-cad-user.dto";
export declare class CondoAdminLegacyCondoController {
    private readonly users;
    constructor(users: CondoAdminLegacyUserService);
    handleKinds(user: IAuthUser, condoId: number): Promise<{
        condoId: number;
        kinds: import("src/common/services/delphi/condo-admin/condo-admin-legacy-user.service").CondoAdminLegacyKind[];
    }>;
}
export declare class CondoAdminLegacyUserController {
    private readonly users;
    constructor(users: CondoAdminLegacyUserService);
    handleCreate(user: IAuthUser, body: CondoAdminLegacyUserDto): Promise<import("src/common/services/delphi/condo-admin/condo-admin-legacy-user.service").CondoAdminLegacyUserView & {
        reactivated: boolean;
    }>;
    handleUpdate(user: IAuthUser, id: number, body: CondoAdminLegacyUserDto): Promise<import("src/common/services/delphi/condo-admin/condo-admin-legacy-user.service").CondoAdminLegacyUserView>;
    handleRemove(user: IAuthUser, id: number, condoId: number): Promise<{
        removed: boolean;
    }>;
    findAll(query: FilterUsuarioDto): Promise<{
        data: any;
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    listMcmsAtivos(): Promise<any>;
    getComplementosConfigMcm(idMcm: number): Promise<any>;
    listStatusUsuario(): Promise<any>;
    findOne(id: number): Promise<any>;
    create(dto: CreateUsuarioDto): Promise<any>;
    update(id: number, dto: UpdateUsuarioDto): Promise<any>;
}
