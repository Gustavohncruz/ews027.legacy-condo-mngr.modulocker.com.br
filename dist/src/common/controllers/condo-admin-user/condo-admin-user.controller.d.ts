import { IAuthUser } from "src/components/ec011.services-auth.modulocker.com.br/interfaces/IAuthUser.interface";
import { CondoAdminUserQueryService } from "src/common/services/delphi/condo-admin/condo-admin-user-query.service";
import { CondoAdminUserCommandService } from "src/common/services/delphi/condo-admin/condo-admin-user-command.service";
import { CondoAdminUserAccessService } from "src/common/services/delphi/condo-admin/condo-admin-user-access.service";
import { LegacyDeliverySearchDto } from "../legacy-delivery/types/legacy-delivery-search.dto";
import { CondoAdminUserBlockDto, CondoAdminUserInviteDto, CondoAdminUserPendingDecideDto, CondoAdminUserPendingQueryDto, CondoAdminUserUpdateDto } from "./types/condo-admin-user.dto";
export declare class CondoAdminUserController {
    private readonly query;
    private readonly commands;
    private readonly access;
    constructor(query: CondoAdminUserQueryService, commands: CondoAdminUserCommandService, access: CondoAdminUserAccessService);
    private scopeOf;
    handleFilters(): Promise<{
        defaultOrder: {
            readonly attribute: "name";
            readonly direction: "asc";
        };
        filters: {
            attribute: string;
            label: string;
            type: import("src/common/services/delphi/legacy-filter/legacy-filter").LegacyFilterType;
            operators: import("src/common/services/delphi/legacy-filter/legacy-filter").LegacyFilterOperator[];
            enumValues: (string | number)[];
            humanize: Record<string, string>;
            orderable: boolean;
        }[];
        orders: {
            attribute: string;
            label: string;
        }[];
        supportsFuzzy: false;
        supportsText: boolean;
    }>;
    handleSearch(user: IAuthUser, body: LegacyDeliverySearchDto): Promise<import("src/common/services/delphi/condo-admin/condo-admin-user-query.service").CondoAdminUserPage>;
    handleDetails(user: IAuthUser, id: string): Promise<Record<string, unknown>>;
    handleInvite(user: IAuthUser, body: CondoAdminUserInviteDto): Promise<{
        id: string;
    }>;
    handleUpdate(user: IAuthUser, id: string, body: CondoAdminUserUpdateDto): Promise<Record<string, unknown>>;
    handleRemove(user: IAuthUser, id: string, modulockerId?: string): Promise<{
        removed: boolean;
    }>;
    handleSend(user: IAuthUser, id: string): Promise<Record<string, unknown>>;
    handlePending(user: IAuthUser, query: CondoAdminUserPendingQueryDto): Promise<import("src/common/services/delphi/condo-admin/condo-admin-user-access.service").CondoAdminPendingUser[]>;
    handlePendingDecide(user: IAuthUser, body: CondoAdminUserPendingDecideDto): Promise<{
        id: string;
        approved: boolean;
        decided: number;
    }>;
    handleBlock(user: IAuthUser, id: string, body: CondoAdminUserBlockDto): Promise<Record<string, unknown>>;
    handleUnblock(user: IAuthUser, id: string, body: CondoAdminUserBlockDto): Promise<Record<string, unknown>>;
    private guard;
}
