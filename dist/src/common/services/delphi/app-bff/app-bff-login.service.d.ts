import { DataSource } from "typeorm";
import { AppLoginRequest, AppLoginResult, AppRenewGuidResult } from "src/components/ec016.message.bus.modulocker.com.br/ews027/app-login/app-login.interface";
export declare class AppLoginDeniedError extends Error {
}
export declare class AppBffLoginService {
    private readonly dataSource;
    private readonly logger;
    constructor(dataSource: DataSource);
    login(request: AppLoginRequest): Promise<AppLoginResult>;
    renewGuid(idUsuario: number): Promise<AppRenewGuidResult>;
}
