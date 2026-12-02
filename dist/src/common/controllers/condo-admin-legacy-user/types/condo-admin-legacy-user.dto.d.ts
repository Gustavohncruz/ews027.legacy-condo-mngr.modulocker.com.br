export declare class CondoAdminLegacyUserKindDto {
    kindId: number;
    value: string;
}
export declare class CondoAdminLegacyUserDto {
    condoId: number;
    name: string;
    phone: string;
    kinds?: CondoAdminLegacyUserKindDto[];
}
