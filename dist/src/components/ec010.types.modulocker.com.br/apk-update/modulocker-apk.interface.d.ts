export declare enum IApkUpdateMode {
    APPUPDMODE_IMMEDIATE = 0,
    APPUPDMODE_SCHEDULED = 1
}
export interface IUpdateApkNotification {
    mode: IApkUpdateMode | string;
    datetime: Date;
    httpserver: {
        url: string;
        filename: string;
    };
}
