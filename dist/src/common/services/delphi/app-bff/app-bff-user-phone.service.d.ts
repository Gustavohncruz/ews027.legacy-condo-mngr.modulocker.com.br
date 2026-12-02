import { DataSource } from "typeorm";
import { AppUserPhoneChangeRequest, AppUserPhoneChangeResult } from "src/components/ec016.message.bus.modulocker.com.br/ews027/app-user/app-user-phone-change.interface";
export declare class AppUserPhoneRefusedError extends Error {
}
export declare class AppUserPhoneUnknownError extends Error {
}
export declare class AppBffUserPhoneService {
    private readonly dataSource;
    private readonly logger;
    private static readonly MIN_PHONE_LENGTH;
    constructor(dataSource: DataSource);
    changePhone(request: AppUserPhoneChangeRequest): Promise<AppUserPhoneChangeResult>;
    private currentPhone;
    private assertFree;
}
