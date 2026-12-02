/**
 * Estado da reserva do MLSW — CONTRATO_MLSW §6.2.
 *
 * Os seis valores são declarados; o device produz hoje apenas os três primeiros.
 * Nenhum handler pode assumir que os outros chegam.
 */
export enum MlswRentState {
    Active = 'active',
    FinishedByUser = 'finishedByUser',
    FinishedByAdmin = 'finishedByAdmin',
    Tampered = 'tampered',
    DoorLeftOpened = 'doorLeftOpened',
    Expired = 'expired',
}
