export interface IBoxRestoreRequest {
    modulockerSN: string;
    boxes: number[];
}
export declare enum BoxRestoreResult {
    success = 0,
    open = 1,
    offline = 2
}
export interface IBoxRestoreResponse {
    box: number;
    result: BoxRestoreResult;
}
export interface IBoxesRestoreResponse {
    boxes: IBoxRestoreResponse[];
}
