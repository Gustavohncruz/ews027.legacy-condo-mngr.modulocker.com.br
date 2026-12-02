/**
 * Classe de erro gravada quando o ews034 responde NotFound para uma referência
 * da encomenda (condomínio, morador ou unidade): a criação não vai dar certo
 * por nova tentativa.
 */
export const DELIVERY_REFERENCE_NOT_FOUND = 'DeliveryReferenceNotFoundError';

export interface DeliveryCreateFailuresRequest {
    deliveryIds: string[];
}

export interface DeliveryCreateFailureRecord {
    /** ISO */
    at:                string;
    errorClass:        string | null;
    errorMessage:      string | null;
    validationMissing: string[] | null;
    durationMs:        number | null;
    permanent:         boolean;
}

export interface DeliveryCreateFailures {
    deliveryId: string;
    /** A falha mais recente não se resolve por nova tentativa. */
    permanent:  boolean;
    /** Mais antigas primeiro. */
    records:    DeliveryCreateFailureRecord[];
}
