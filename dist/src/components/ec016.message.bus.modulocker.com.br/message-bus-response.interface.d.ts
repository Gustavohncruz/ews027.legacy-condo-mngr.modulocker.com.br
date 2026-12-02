export declare enum MessageBusResponseCode {
    Ok = 200,
    Created = 201,
    NoContent = 204,
    BadRequest = 400,
    Forbidden = 403,
    NotFound = 404,
    RequestTimeout = 408,
    Conflict = 409,
    Error = 500
}
export declare const AcceptableCodes: MessageBusResponseCode[];
export interface MessageBusResponse<T = any> {
    code: MessageBusResponseCode;
    message: string;
    payload?: T;
}
