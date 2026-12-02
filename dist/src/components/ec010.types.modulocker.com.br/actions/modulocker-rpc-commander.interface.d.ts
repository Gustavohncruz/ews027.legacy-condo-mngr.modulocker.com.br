export declare enum RpcCommanderResult {
    success = 0,
    invalidArgs = -1,
    noContent = -2,
    expcetion = -3
}
export interface IRpcCommandResult {
    resultCode: RpcCommanderResult;
    message: string;
    payload: any;
}
