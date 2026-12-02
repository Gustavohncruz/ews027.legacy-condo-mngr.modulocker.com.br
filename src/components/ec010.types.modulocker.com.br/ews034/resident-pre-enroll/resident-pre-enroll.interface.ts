/**
 * Contrato do pré-cadastro de moradores: o síndico informa um telefone e a lista
 * de moradores daquele telefone, o morador recebe um link, lê os termos e aceita
 * ou rejeita. No aceite os moradores são criados no condomínio.
 *
 * Fluxo distinto do WppChatSession (portaria virtual), onde é o morador quem
 * monta a própria lista.
 */

export enum ResidentPreEnrollAckState {
    Acked = 'acked',
    NotAcked = 'notAcked',
    Waiting = 'waiting',
}

/** Situação de uma célula da grade de propagação (um morador num destino). */
export enum ResidentPreEnrollSyncState {
    Pending = 'pending',
    Sent = 'sent',
    Failed = 'failed',
    Exhausted = 'exhausted',
}

/** Um morador do pré-cadastro, como o síndico o informou. */
export interface ResidentPreEnrollDetail {
    name: string;
    /**
     * Um valor por nível de unidade do condomínio, na ordem de UnitKind.index —
     * a mesma ordem das colunas da tela de cadastro.
     */
    kindValues: string[];
    isHandi?: boolean;
    receiveOnlyOnAccessible?: boolean;
    receiveIfood?: boolean;
}

export interface ResidentPreEnrollCreateRequest {
    phone: string;
    condoId: string;
    names: ResidentPreEnrollDetail[];
}

export interface ResidentPreEnrollCreateResult {
    id: string;
    slug: string;
    link: string;
    state: ResidentPreEnrollAckState;
}

export interface ResidentPreEnrollSyncCell {
    status: ResidentPreEnrollSyncState;
    at?: string;
    attempts: number;
    errorMessage?: string;
}

export interface ResidentPreEnrollSyncDeviceCell extends ResidentPreEnrollSyncCell {
    serialNumber: string;
}

/** Uma linha da grade: o morador criado e sua situação em cada destino. */
export interface ResidentPreEnrollResidentStatus extends ResidentPreEnrollDetail {
    identifierId?: string;
    condo: ResidentPreEnrollSyncCell;
    modulockers: ResidentPreEnrollSyncDeviceCell[];
}

export interface ResidentPreEnrollModulocker {
    serialNumber: string;
    description: string;
}

/** Quantos pares morador × destino há em cada situação. */
export interface ResidentPreEnrollSyncCounters {
    sent: number;
    pending: number;
    failed: number;
    exhausted: number;
}

/** Item da listagem: o resumo, sem a grade. */
export interface ResidentPreEnrollSummary {
    id: string;
    phone: string;
    /**
     * De qual condomínio é o convite. Ausente na listagem escopada, que já
     * conhece o condomínio pela rota; presente na busca, que atravessa todos.
     */
    condo?: { id: string; name: string };
    state: ResidentPreEnrollAckState;
    startedAt: string;
    ackedAt?: string;
    residentsCount: number;
    synchedOnCondo: boolean;
    synchedOnModulocker: boolean;
    counters: ResidentPreEnrollSyncCounters;
    errorMessage?: string;
}

/** Detalhe: a grade completa de moradores × modulockers. */
export interface ResidentPreEnrollDetailResult {
    id: string;
    phone: string;
    state: ResidentPreEnrollAckState;
    startedAt: string;
    ackedAt?: string;
    condo: { id: string; name: string };
    synchedOnCondo: boolean;
    synchedOnModulocker: boolean;
    errorMessage?: string;
    /** os modulockers do condomínio, na mesma ordem em que aparecem em cada morador */
    modulockers: ResidentPreEnrollModulocker[];
    residents: ResidentPreEnrollResidentStatus[];
}

/** O que a página pública de aceite recebe. */
export interface ResidentPreEnrollTermsInfo {
    valid: boolean;
    state?: ResidentPreEnrollAckState;
    condoName?: string;
    phone?: string;
    residents?: ResidentPreEnrollDetail[];
    /** níveis de unidade do condomínio, para rotular a unidade de cada morador */
    unitKinds?: string[];
    /** HTML dos termos de uso */
    terms?: string;
}

export interface ResidentPreEnrollAckRequest {
    accepted: boolean;
}

export interface ResidentPreEnrollAckResult {
    state: ResidentPreEnrollAckState;
    ackedAt: string;
    /** quantos moradores foram criados; zero na rejeição */
    created: number;
}
