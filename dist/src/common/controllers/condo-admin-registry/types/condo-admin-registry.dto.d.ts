export declare class RegistryOwnerDto {
    razaoSocial?: string;
    cnpj?: string;
}
export declare class RegistryAddressDto {
    street?: string;
    number?: string;
    district?: string;
    zipCode?: string;
    cityId?: number;
}
export declare class RegistryComplementTypeDto {
    typeId: number;
}
export declare class RegistryComplementTypeReplaceDto {
    newTypeId: number;
}
export declare class RegistryComplementTypeOrderDto {
    typeIds: number[];
}
export declare class RegistryModulockerDto {
    site?: string;
    condoDescription?: string;
    integratorId?: number | null;
    description?: string;
    statusId?: number;
    automaticApprove?: boolean;
    serialNumber?: string;
    ip?: string;
    cahtaValidityMinutes?: number;
    partnerId?: number;
    modalityId?: number;
    contractTypeId?: number;
    conciergeTypeId?: number;
    notes?: string;
    blockHandicap?: boolean;
    protobufferId?: number;
}
export declare class RegistryDeliverySettingsDto {
    deliverer?: number;
    sirenMode?: number;
    regularDeliveryMode?: number;
    viewQrCode?: boolean;
}
export declare class RegistryModuleDto {
    description?: string;
    bridgeAddr?: number;
}
export declare class RegistryBoxDto {
    parameterId?: number;
    handicap?: boolean;
    reserved?: boolean;
    thermal?: boolean;
}
export declare class RegistryBoxItemDto extends RegistryBoxDto {
    tag: number;
}
export declare class RegistryBoxesDto {
    boxes: RegistryBoxItemDto[];
}
export declare class RegistryParameterDto {
    value: string;
}
export declare class RegistryNewModuleDto {
    templateId: number;
    description?: string;
    notes?: string;
    order?: number;
}
export declare class RegistryNewAddressDto {
    street: string;
    number: string;
    district: string;
    zipCode: string;
    cityId: number;
}
export declare class RegistryNewModulockerDto {
    razaoSocial: string;
    cnpj?: string;
    address: RegistryNewAddressDto;
    site?: string;
    integratorId?: number;
    description?: string;
    cahtaValidityMinutes?: number;
    ip?: string;
    notes?: string;
    statusId?: number;
    automaticApprove?: boolean;
    partnerId?: number;
    modalityId?: number;
    contractTypeId?: number;
    conciergeTypeId?: number;
    blockHandicap?: boolean;
    protobufferId?: number;
    complementTypeIds?: number[];
    modules: RegistryNewModuleDto[];
}
