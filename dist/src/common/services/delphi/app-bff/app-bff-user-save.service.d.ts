import { DataSource } from "typeorm";
import { AppUserSaveRequest, AppUserSaveResult } from "src/components/ec016.message.bus.modulocker.com.br/ews027/app-user/app-user-save.interface";
export declare class AppUserSaveRefusedError extends Error {
}
export declare class AppBffUserSaveService {
    private readonly dataSource;
    private readonly logger;
    private static readonly MIN_PHONE_LENGTH;
    private static readonly TASK_NOTIFY_USER;
    private static readonly LINK_WAITING;
    private static readonly TASK_PENDING;
    private static readonly TASK_NOTE;
    constructor(dataSource: DataSource);
    save(request: AppUserSaveRequest): Promise<AppUserSaveResult>;
    private notifyModulocker;
    private mcmListOfThisPlatform;
    private readGuid;
    private assertComplementsInStandard;
    private static inStandard;
    private updateUser;
    private mcmsWithEditedUnit;
    private backToApproval;
    private saveComplements;
}
