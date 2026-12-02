export interface TrackedDispatch {
    idTaskTray: number;
    task: number;
    idUsuario?: number;
    idMcm?: number;
}
export declare class ModulockerDispatchTracker {
    private static readonly storage;
    static run<T>(dispatches: TrackedDispatch[], operation: () => T): T;
    static record(dispatch: TrackedDispatch): void;
}
