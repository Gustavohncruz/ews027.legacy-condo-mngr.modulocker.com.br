import { DataSource } from "typeorm";
import { BusSmsService } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/bus-sms.service";
import { UserIdentityService } from "src/common/services/delphi/user/user-identity.service";
import { TestSupportCodeStore } from "src/common/services/test-support/test-support-code.store";
import { UserAddToMcmRequest, UserAddToMcmResult } from "src/components/ec016.message.bus.modulocker.com.br/ews027/user/user-add-to-mcm.interface";
import { AppActivationResendRequest, AppActivationResendResult, AppActivationStartRequest, AppActivationStartResult } from "src/components/ec016.message.bus.modulocker.com.br/ews027/app-activation/app-activation.interface";
export declare class ActivationMcmWithoutManagerError extends Error {
}
export declare class ActivationNotFoundError extends Error {
}
export declare class ActivationExpiredError extends Error {
}
export declare class ActivationBlockedError extends Error {
}
export declare class ActivationNotManagerError extends Error {
}
export declare class AppBffActivationService {
    private readonly dataSource;
    private readonly sms;
    private readonly userIdentity;
    private readonly testSupportCodes;
    private readonly logger;
    private static readonly VALIDITY_PARAMETER;
    private static readonly STATUS_ACTIVE;
    private static readonly STATUS_WAITING;
    constructor(dataSource: DataSource, sms: BusSmsService, userIdentity: UserIdentityService, testSupportCodes: TestSupportCodeStore);
    addToMcm(request: UserAddToMcmRequest): Promise<UserAddToMcmResult>;
    private isLinked;
    start(request: AppActivationStartRequest): Promise<AppActivationStartResult>;
    resend(request: AppActivationResendRequest): Promise<AppActivationResendResult>;
    private residentByPhone;
    private managerByPhone;
    private assertActive;
    private writeToken;
    private static newCode;
    private readEnrollment;
    private upsertUser;
    private linkGroup;
    private ensureAddress;
    private ensureComplements;
    private sendCode;
    check(tokenHash: string): Promise<number>;
}
