export enum SSTransactionStates {
    Created = 0,
    WaitingPayment = 1,
    Paid = 2,
    AvailableToUser = 3,
    Expired = 4,
    FinishedByUser = 5,
    Collected = 6,
    CancelledByServer = 7,
    ErrorOnCreate = 8,
    ErrorNotPaid = 9,
    CANCELLED_BY_ADMIN = 10,
}

export enum SSTransactionHWStates {
    CREATED = 0,
    WAITING_PAYMENT = 1,
    PAID = 2,
    AVAILABLE_TO_USER = 3,
    EXPIRED = 4,
    FINISHED_BY_USER = 5,
    COLLECTED = 6,
    CANCELLED_BY_SERVER = 7,
    ERROR_ON_CREATE = 8,
    ERROR_NOT_PAID = 9,
    CANCELLED_BY_ADMIN = 10
}

export const SSTransactionStateLabels: Record<SSTransactionStates, string> = {
    [SSTransactionStates.Created]: 'Criada',
    [SSTransactionStates.WaitingPayment]: 'Aguardando Pagamento',
    [SSTransactionStates.Paid]: 'Paga',
    [SSTransactionStates.AvailableToUser]: 'Disponível para Usuário',
    [SSTransactionStates.Expired]: 'Expirada',
    [SSTransactionStates.FinishedByUser]: 'Finalizada pelo Usuário',
    [SSTransactionStates.Collected]: 'Coletada pela Administração',
    [SSTransactionStates.CancelledByServer]: 'Cancelada pelo Servidor',
    [SSTransactionStates.ErrorOnCreate]: 'Erro ao Criar',
    [SSTransactionStates.ErrorNotPaid]: 'Não Paga',
    [SSTransactionStates.CANCELLED_BY_ADMIN]: 'Cancelada pela Administração'
};