export declare class CondoAdminCondoUpdateDto {
    site?: string;
    description?: string;
    razaoSocial?: string;
    cnpj?: string;
}
export declare class CondoAdminAddressUpdateDto {
    street?: string;
    number?: string;
    complement?: string;
    district?: string;
    zipCode?: string;
    cityId?: number;
}
export declare class CondoAdminModulockerUpdateDto {
    description?: string;
    notes?: string;
    label?: string;
    cahtaValidityMinutes?: number;
    automaticApprove?: boolean;
    offlinePickup?: boolean;
    blockHandicap?: boolean;
    latitude?: number;
    longitude?: number;
    address?: CondoAdminAddressUpdateDto;
}
