export interface IModulockerResultInfo {
    totalSize: number;
    offset: number;
    resultSize: number;
}
export interface IModulockerResult {
    info: IModulockerResultInfo;
    data: any[];
}
