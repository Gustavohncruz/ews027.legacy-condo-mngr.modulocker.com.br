import { DataSource } from "typeorm";
import { Bus034ResidentService } from "src/components/ec016.message.bus.modulocker.com.br/ews034/residents/bus-resident.service";
import { UserEnsureByPhoneRequest, UserEnsureByPhoneResult } from "src/components/ec016.message.bus.modulocker.com.br/ews027/user/user-identity.interface";
export declare class UserIdentityInvalidError extends Error {
}
export declare class UserIdentityService {
    private readonly dataSource;
    private readonly bus034Resident;
    private readonly logger;
    constructor(dataSource: DataSource, bus034Resident: Bus034ResidentService);
    ensureByPhone(request: UserEnsureByPhoneRequest): Promise<UserEnsureByPhoneResult>;
    private ensureGuid;
    accountOwnerOf(phone: string): Promise<number>;
    private findByPhone;
    private create;
    private static onlyDigits;
}
