/**
 * Criações de encomenda enviadas pelo dispositivo cuja sincronização com o
 * ews006 esgotou as tentativas. Enquanto estiverem aqui, o dispositivo não tem
 * o código da encomenda e não envia os steps dela.
 */
export enum DeliveryInboxState {
    /** Esgotou por falha passageira; pode ser religada. */
    Exhausted = 'exhausted',
    /** Já voltou à fila e está sendo tentada de novo. */
    Retrying  = 'retrying',
    /** O ews006 recusa por referência inexistente; religar não resolve. */
    Permanent = 'permanent',
}

export interface DeliveryInboxExhaustedListRequest {
    offset: number;
    limit:  number;
}

export interface DeliveryInboxExhaustedItem {
    /** Id do recebimento no inbox — é o id usado para religar. */
    inboxId:        string;
    syncableId:     string;
    deliveryId:     string;
    serialNumber:   string;
    tag:            number | null;
    residentId:     string | null;
    unitId:         string | null;
    deliveryByUnit: boolean;
    /** Criação da encomenda no dispositivo (ISO). */
    createdAt:      string;
    attempts:       number;
    /** Momento em que a última tentativa esgotou (ISO). */
    exhaustedAt:    string;
    lastError:      string | null;
    state:          DeliveryInboxState;
    retriggerable:  boolean;
    /** Motivo do estado quando não pode ser religada. */
    stateReason:    string | null;
}

export interface DeliveryInboxExhaustedPage {
    total:  number;
    offset: number;
    limit:  number;
    items:  DeliveryInboxExhaustedItem[];
}

export interface DeliveryInboxRetriggerRequest {
    /** Ids de recebimento (`inboxId`). */
    ids:          string[];
    requestedBy?: string;
}
