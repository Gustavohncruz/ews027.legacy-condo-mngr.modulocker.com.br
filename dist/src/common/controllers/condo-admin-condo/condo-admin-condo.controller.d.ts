import { IAuthUser } from "src/components/ec011.services-auth.modulocker.com.br/interfaces/IAuthUser.interface";
import { CondoAdminCondoService } from "src/common/services/delphi/condo-admin/condo-admin-condo.service";
import { CondoAdminCondoUpdateDto, CondoAdminModulockerUpdateDto } from "./types/condo-admin-condo.dto";
export declare class CondoAdminCondoController {
    private readonly condos;
    constructor(condos: CondoAdminCondoService);
    private scopeOf;
    handleCities(): Promise<{
        id: number;
        name: string;
        uf: string;
    }[]>;
    handleSearch(user: IAuthUser, search?: string, offset?: string, limit?: string): Promise<import("src/common/services/delphi/condo-admin/condo-admin-condo.service").CondoAdminCondoPage>;
    handleDetails(user: IAuthUser, id: string): Promise<{
        id: any;
        site: any;
        description: any;
        razaoSocial: any;
        cnpj: any;
        modulockers: any;
    }>;
    handleUpdate(user: IAuthUser, id: string, body: CondoAdminCondoUpdateDto): Promise<{
        id: any;
        site: any;
        description: any;
        razaoSocial: any;
        cnpj: any;
        modulockers: any;
    }>;
    handleModulockerUpdate(user: IAuthUser, id: string, modulockerId: string, body: CondoAdminModulockerUpdateDto): Promise<{
        id: any;
        site: any;
        description: any;
        razaoSocial: any;
        cnpj: any;
        modulockers: any;
    }>;
    private guard;
}
