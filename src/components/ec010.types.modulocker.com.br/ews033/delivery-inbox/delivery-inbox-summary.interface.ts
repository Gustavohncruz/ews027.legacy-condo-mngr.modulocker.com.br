/**
 * Resumo das falhas na criação de encomendas vindas do dispositivo, numa janela
 * de dias: o que ainda está pendente, quantas tentativas falharam, por quê e em
 * quais dispositivos. O motivo é o que o ews006 registrou na recusa (Houston).
 */
export interface DeliveryInboxSummaryRequest {
    days: number;
}

export interface DeliveryInboxSummaryDay {
    /** Dia no fuso America/Sao_Paulo (YYYY-MM-DD). */
    day:      string;
    attempts: number;
}

export interface DeliveryInboxSummaryReason {
    reason:     string;
    deliveries: number;
}

export interface DeliveryInboxSummaryDevice {
    serialNumber:  string;
    deliveries:    number;
    attempts:      number;
    /** Última tentativa que falhou (ISO). */
    lastFailureAt: string;
    lastReason:    string | null;
}

export interface DeliveryInboxSummary {
    days:           number;
    /** Encomendas ainda sem código que falharam na janela; soma de permanent, retrying e exhausted. */
    failed:         number;
    permanent:      number;
    retrying:       number;
    exhausted:      number;
    /** Tentativas que falharam na janela, de qualquer encomenda. */
    failedAttempts: number;
    perDay:         DeliveryInboxSummaryDay[];
    reasons:        DeliveryInboxSummaryReason[];
    devices:        DeliveryInboxSummaryDevice[];
}
