export enum AtrioActionResult {
    Ok = 0,
    InvalidJson = 1,
    InvalidTid = 2,
    InvalidArgs = 3,
    Disabled = 4,
    Timeout = 5,
    Exception = 6,
    NoResponseFromDevice = 7,
    // Equipamento sem conexao viva no broker. Distinto de NoResponseFromDevice:
    // aqui retentar agora e' inutil, e quem reconcilia e' o proprio equipamento
    // quando o link volta.
    NotConnected = 8,
};