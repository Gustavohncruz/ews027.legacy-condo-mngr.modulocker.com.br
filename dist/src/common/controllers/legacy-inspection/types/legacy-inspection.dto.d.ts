export declare class LegacyInspectionGuestDto {
    phone: string;
    name: string;
}
export declare class LegacyInspectionOpenDto {
    serialNumber: string;
    tag: number;
    expiresIntervalHours: number;
    userId?: string;
    guest?: LegacyInspectionGuestDto;
}
export declare class LegacyInspectionOpenWhatsappDto extends LegacyInspectionOpenDto {
    phone: string;
    name: string;
}
