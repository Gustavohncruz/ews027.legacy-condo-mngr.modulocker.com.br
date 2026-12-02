import { DataSource } from "typeorm";
import { MessageBusResponse } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";
import { LegacySetAppOnlyRequestInterface } from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-app-only.interface";
export interface McmManagementFlagAudit {
    snMcm: string;
    before: number;
    after: number;
}
export interface UserManagementFlagAudit {
    scoped: number;
    before: number;
    after: number;
}
export declare class LegacyAppOnlyService {
    private readonly dataSource;
    private readonly logger;
    constructor(dataSource: DataSource);
    setAppOnly(request: LegacySetAppOnlyRequestInterface): Promise<MessageBusResponse>;
    private resolveIdInstall;
    private readManagementFlags;
    private readonly usersOfInstallPredicate;
    private clearUserManagementFlags;
    private countUserManagementFlags;
    private mergeAudit;
}
