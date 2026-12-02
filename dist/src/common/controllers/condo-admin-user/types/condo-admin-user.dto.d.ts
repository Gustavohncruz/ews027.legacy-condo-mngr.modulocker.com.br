export declare class CondoAdminUserInviteDto {
    phone: string;
    modulockerIds: string[];
}
export declare class CondoAdminUserComplementDto {
    id: string;
    value: string;
}
export declare class CondoAdminUserUpdateDto {
    name?: string;
    cpf?: string;
    email?: string;
    nickname?: string;
    notes?: string;
    isHandicap?: boolean;
    receiveInCommonBoxes?: boolean;
    complements?: CondoAdminUserComplementDto[];
}
export declare class CondoAdminUserBlockDto {
    condoId: string;
}
export declare class CondoAdminUserPendingQueryDto {
    condoId: string;
}
export declare class CondoAdminUserPendingDecideDto {
    condoId: string;
    userId: string;
    approve: boolean;
}
