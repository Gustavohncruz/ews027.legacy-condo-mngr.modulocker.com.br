export interface SyncTimelineEvent {
    at: string;
    kind: string;
    title: string;
    success: boolean;
    durationMs: number | null;
    message: string | null;
    source: string;
    detail: unknown | null;
}
export interface SyncTimeline {
    id: string;
    events: SyncTimelineEvent[];
}
export interface SyncTimelineRequest {
    id: string;
}
