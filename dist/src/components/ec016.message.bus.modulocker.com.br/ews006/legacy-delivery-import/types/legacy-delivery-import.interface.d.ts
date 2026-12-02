export interface LegacyDeliveryImportItemInterface {
    legacyId: string;
    payload: {
        [key: string]: string | number | boolean | null;
    };
}
export interface LegacyDeliveryImportRequestInterface {
    serialNumber: string;
    migrationItemId: string;
    batch: LegacyDeliveryImportItemInterface[];
}
export interface LegacyDeliveryImportResponseInterface {
    imported: number;
    failed: number;
    failures: {
        legacyId: string;
        reason: string;
    }[];
}
