export interface MlswIotNotifyInterface<T> {
    serialNumber: string;
    payload: T;
}
export interface MlswRejectedItemInterface {
    id: string;
    reason: string;
}
