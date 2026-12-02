import { DataSource } from "typeorm";
import { UserIdentityService } from "src/common/services/delphi/user/user-identity.service";
import { AppBffAppPermissionGrantRequest, AppBffAppPermissionRevokeRequest } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
export declare class AppPermissionInstallError extends Error {
}
export declare class AppPermissionPhoneError extends Error {
}
export declare class AppPermissionInactiveError extends Error {
}
export declare class AppBffAppPermissionService {
    private readonly dataSource;
    private readonly userIdentity;
    private readonly logger;
    private static readonly ATIVO;
    private static readonly SUSPENSO;
    private static readonly ORIGEM_ADMIN;
    private static readonly FORMATO_UUID;
    constructor(dataSource: DataSource, userIdentity: UserIdentityService);
    grant(request: AppBffAppPermissionGrantRequest): Promise<{
        idUsuario: number;
        uuidUsuario: string;
    }>;
    revoke(request: AppBffAppPermissionRevokeRequest): Promise<{
        alcancados: number;
    }>;
    private groupsOf;
    private mcmsOf;
    private static activeMcms;
    private groupOf;
    private createAddress;
    private managerWindow;
    private ensureUser;
    private linkGroup;
}
