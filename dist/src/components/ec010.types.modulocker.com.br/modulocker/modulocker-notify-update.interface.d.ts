export declare enum ModulockerUpdateStatusEnum {
    updated = 0,
    retrySend = 1,
    errorOnUpdate = 2
}
export interface IModulockerNotifyUpdateLog {
    status?: ModulockerUpdateStatusEnum;
    retryCounter: number;
    nextTouch: Date;
    modulocker: string;
}
