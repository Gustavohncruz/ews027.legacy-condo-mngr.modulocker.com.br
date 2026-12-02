export enum MessageBusResponseCode {
    Ok = 200,
    Created = 201,
    NoContent = 204,
    BadRequest = 400,
    /** O pedido e de quem nao tem a permissao — no app de gestao, o 403 "App do Gestor nao foi habilitado". */
    Forbidden = 403,
    NotFound = 404,
    /** Codigo de ativacao vencido — o app oferece reenviar, e nao e erro. */
    RequestTimeout = 408,
    Conflict = 409,
    Error = 500
}

export const AcceptableCodes = [
    MessageBusResponseCode.Ok,
    MessageBusResponseCode.Created,
    MessageBusResponseCode.NoContent,
    // Conflict é tratado como sucesso para tornar insertTransaction/updateTransaction
    // idempotente: se o Delphi já tem a transação registrada (ex.: timer reentrante
    // após timeout local), aceitamos como "OK, já está sincronizado".
    MessageBusResponseCode.Conflict,
]

export interface MessageBusResponse<T = any> {
    code: MessageBusResponseCode;
    message: string;
    payload?: T;
}