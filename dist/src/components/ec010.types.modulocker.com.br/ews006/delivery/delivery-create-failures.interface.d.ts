export declare const DELIVERY_REFERENCE_NOT_FOUND = "DeliveryReferenceNotFoundError";
export interface DeliveryCreateFailuresRequest {
    deliveryIds: string[];
}
export interface DeliveryCreateFailureRecord {
    at: string;
    errorClass: string | null;
    errorMessage: string | null;
    validationMissing: string[] | null;
    durationMs: number | null;
    permanent: boolean;
}
export interface DeliveryCreateFailures {
    deliveryId: string;
    permanent: boolean;
    records: DeliveryCreateFailureRecord[];
}
