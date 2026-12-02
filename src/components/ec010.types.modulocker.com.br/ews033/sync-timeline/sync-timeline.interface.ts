/** Um marco na linha do tempo de sincronização de um item com o dispositivo. */
export interface SyncTimelineEvent {
    /** ISO */
    at:         string;
    kind:       string;
    title:      string;
    success:    boolean;
    durationMs: number | null;
    message:    string | null;
    /** Serviço que registrou o marco. */
    source:     string;
    /** Dados brutos do marco (payload enviado, erro do serviço), para inspeção. */
    detail:     unknown | null;
}

export interface SyncTimeline {
    id:     string;
    events: SyncTimelineEvent[];
}

export interface SyncTimelineRequest {
    id: string;
}
