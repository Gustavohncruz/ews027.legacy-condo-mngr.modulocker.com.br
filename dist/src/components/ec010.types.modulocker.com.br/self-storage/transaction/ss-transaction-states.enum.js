"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SSTransactionStateLabels = exports.SSTransactionHWStates = exports.SSTransactionStates = void 0;
var SSTransactionStates;
(function (SSTransactionStates) {
    SSTransactionStates[SSTransactionStates["Created"] = 0] = "Created";
    SSTransactionStates[SSTransactionStates["WaitingPayment"] = 1] = "WaitingPayment";
    SSTransactionStates[SSTransactionStates["Paid"] = 2] = "Paid";
    SSTransactionStates[SSTransactionStates["AvailableToUser"] = 3] = "AvailableToUser";
    SSTransactionStates[SSTransactionStates["Expired"] = 4] = "Expired";
    SSTransactionStates[SSTransactionStates["FinishedByUser"] = 5] = "FinishedByUser";
    SSTransactionStates[SSTransactionStates["Collected"] = 6] = "Collected";
    SSTransactionStates[SSTransactionStates["CancelledByServer"] = 7] = "CancelledByServer";
    SSTransactionStates[SSTransactionStates["ErrorOnCreate"] = 8] = "ErrorOnCreate";
    SSTransactionStates[SSTransactionStates["ErrorNotPaid"] = 9] = "ErrorNotPaid";
    SSTransactionStates[SSTransactionStates["CANCELLED_BY_ADMIN"] = 10] = "CANCELLED_BY_ADMIN";
})(SSTransactionStates || (exports.SSTransactionStates = SSTransactionStates = {}));
var SSTransactionHWStates;
(function (SSTransactionHWStates) {
    SSTransactionHWStates[SSTransactionHWStates["CREATED"] = 0] = "CREATED";
    SSTransactionHWStates[SSTransactionHWStates["WAITING_PAYMENT"] = 1] = "WAITING_PAYMENT";
    SSTransactionHWStates[SSTransactionHWStates["PAID"] = 2] = "PAID";
    SSTransactionHWStates[SSTransactionHWStates["AVAILABLE_TO_USER"] = 3] = "AVAILABLE_TO_USER";
    SSTransactionHWStates[SSTransactionHWStates["EXPIRED"] = 4] = "EXPIRED";
    SSTransactionHWStates[SSTransactionHWStates["FINISHED_BY_USER"] = 5] = "FINISHED_BY_USER";
    SSTransactionHWStates[SSTransactionHWStates["COLLECTED"] = 6] = "COLLECTED";
    SSTransactionHWStates[SSTransactionHWStates["CANCELLED_BY_SERVER"] = 7] = "CANCELLED_BY_SERVER";
    SSTransactionHWStates[SSTransactionHWStates["ERROR_ON_CREATE"] = 8] = "ERROR_ON_CREATE";
    SSTransactionHWStates[SSTransactionHWStates["ERROR_NOT_PAID"] = 9] = "ERROR_NOT_PAID";
    SSTransactionHWStates[SSTransactionHWStates["CANCELLED_BY_ADMIN"] = 10] = "CANCELLED_BY_ADMIN";
})(SSTransactionHWStates || (exports.SSTransactionHWStates = SSTransactionHWStates = {}));
exports.SSTransactionStateLabels = {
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
//# sourceMappingURL=ss-transaction-states.enum.js.map