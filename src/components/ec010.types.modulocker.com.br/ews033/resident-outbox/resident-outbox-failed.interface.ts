/**
 * Envios de destinatário (morador) ao dispositivo que não se completaram:
 * recusados pelo dispositivo ou pendentes além do prazo.
 */
export enum ResidentOutboxState {
    /** Recusado pelo dispositivo; pode voltar à fila. */
    Rejected          = 'rejected',
    /** Recusado, mas já existe um envio igual pendente para o dispositivo. */
    RejectedDuplicate = 'rejected-duplicate',
    /** Pendente e o aviso ao dispositivo esgotou as tentativas. */
    NotifyExhausted   = 'notify-exhausted',
    /** Pendente; o dispositivo foi avisado e não confirmou. */
    NotifiedUnacked   = 'notified-unacked',
    /** Pendente; o aviso ao dispositivo ainda está sendo tentado. */
    Waiting           = 'waiting',
}

export interface ResidentOutboxFailedListRequest {
    offset: number;
    limit:  number;
}

export interface ResidentOutboxFailedItem {
    outboxId:      string;
    serialNumber:  string;
    /** insert | update | remove | upsert */
    command:       string;
    residentId:    string;
    residentName:  string | null;
    /** Publicação no outbox (ISO). */
    createdAt:     string;
    synchedAt:     string | null;
    rejectReason:  string | null;
    notifyAttempts: number;
    lastError:     string | null;
    state:         ResidentOutboxState;
    retriggerable: boolean;
    stateReason:   string | null;
}

export interface ResidentOutboxFailedPage {
    total:  number;
    offset: number;
    limit:  number;
    items:  ResidentOutboxFailedItem[];
}

export interface ResidentOutboxRetriggerRequest {
    /** Ids de outbox (`outboxId`). */
    ids:          string[];
    requestedBy?: string;
}
