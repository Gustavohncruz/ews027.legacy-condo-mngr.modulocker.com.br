"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SSTransactionStepLabels = exports.SSTransactionStep = void 0;
var SSTransactionStep;
(function (SSTransactionStep) {
    SSTransactionStep[SSTransactionStep["LOCAL_CREATED"] = 0] = "LOCAL_CREATED";
    SSTransactionStep[SSTransactionStep["CREATED_ON_SERVER"] = 1] = "CREATED_ON_SERVER";
    SSTransactionStep[SSTransactionStep["REQUEST_PAYMENT"] = 2] = "REQUEST_PAYMENT";
    SSTransactionStep[SSTransactionStep["PAID"] = 3] = "PAID";
    SSTransactionStep[SSTransactionStep["NOT_PAID"] = 4] = "NOT_PAID";
    SSTransactionStep[SSTransactionStep["CANCELLED_NOT_PAID"] = 5] = "CANCELLED_NOT_PAID";
    SSTransactionStep[SSTransactionStep["USER_OPEN_BOX"] = 6] = "USER_OPEN_BOX";
    SSTransactionStep[SSTransactionStep["USER_LAST_OPEN"] = 7] = "USER_LAST_OPEN";
    SSTransactionStep[SSTransactionStep["EXPIRED"] = 8] = "EXPIRED";
    SSTransactionStep[SSTransactionStep["USER_PAY_EXTENSION"] = 9] = "USER_PAY_EXTENSION";
    SSTransactionStep[SSTransactionStep["COLLECTED_BY_ADMIN"] = 10] = "COLLECTED_BY_ADMIN";
    SSTransactionStep[SSTransactionStep["CANCELLED_BY_SERVER"] = 11] = "CANCELLED_BY_SERVER";
    SSTransactionStep[SSTransactionStep["BOX_CLOSED_AFTER_LEFT_OPEN"] = 12] = "BOX_CLOSED_AFTER_LEFT_OPEN";
    SSTransactionStep[SSTransactionStep["BOX_LEFT_OPEN"] = 13] = "BOX_LEFT_OPEN";
    SSTransactionStep[SSTransactionStep["BOX_ERROR_ON_OPEN_TO_PICK"] = 14] = "BOX_ERROR_ON_OPEN_TO_PICK";
    SSTransactionStep[SSTransactionStep["BOX_CLOSED_AFTER_OPENNED"] = 15] = "BOX_CLOSED_AFTER_OPENNED";
    SSTransactionStep[SSTransactionStep["WAITING_PAYMENT"] = 16] = "WAITING_PAYMENT";
    SSTransactionStep[SSTransactionStep["REMOVED_BY_LOCAL_EXCEPTION"] = 17] = "REMOVED_BY_LOCAL_EXCEPTION";
    SSTransactionStep[SSTransactionStep["BOX_OPEN_TO_DROP"] = 18] = "BOX_OPEN_TO_DROP";
    SSTransactionStep[SSTransactionStep["BOX_CLOSED_AFTER_DROP"] = 19] = "BOX_CLOSED_AFTER_DROP";
    SSTransactionStep[SSTransactionStep["BOX_LEFT_OPEN_ON_DROP"] = 20] = "BOX_LEFT_OPEN_ON_DROP";
    SSTransactionStep[SSTransactionStep["BOX_ERROR_ON_OPEN_TO_DROP"] = 21] = "BOX_ERROR_ON_OPEN_TO_DROP";
    SSTransactionStep[SSTransactionStep["ADD_NEW_PERIOD"] = 22] = "ADD_NEW_PERIOD";
    SSTransactionStep[SSTransactionStep["BOX_TAMPERED"] = 23] = "BOX_TAMPERED";
    SSTransactionStep[SSTransactionStep["BOX_RESTORED"] = 24] = "BOX_RESTORED";
    SSTransactionStep[SSTransactionStep["CANCELLED_BY_ADMIN"] = 25] = "CANCELLED_BY_ADMIN";
    SSTransactionStep[SSTransactionStep["ADD_EXTENSION_INTERVAL"] = 26] = "ADD_EXTENSION_INTERVAL";
})(SSTransactionStep || (exports.SSTransactionStep = SSTransactionStep = {}));
;
exports.SSTransactionStepLabels = {
    [SSTransactionStep.LOCAL_CREATED]: 'Criada Localmente',
    [SSTransactionStep.CREATED_ON_SERVER]: 'Criada no Servidor',
    [SSTransactionStep.REQUEST_PAYMENT]: 'Solicitar Pagamento',
    [SSTransactionStep.PAID]: 'Paga',
    [SSTransactionStep.NOT_PAID]: 'Não Paga',
    [SSTransactionStep.CANCELLED_NOT_PAID]: 'Cancelada - Não Paga',
    [SSTransactionStep.USER_OPEN_BOX]: 'Usuário Abriu o Compartimento',
    [SSTransactionStep.USER_LAST_OPEN]: 'Última Abertura do Usuário',
    [SSTransactionStep.EXPIRED]: 'Expirada',
    [SSTransactionStep.USER_PAY_EXTENSION]: 'Usuário Pagou Extensão',
    [SSTransactionStep.COLLECTED_BY_ADMIN]: 'Coletada pelo Administrador',
    [SSTransactionStep.CANCELLED_BY_SERVER]: 'Cancelada pelo Servidor',
    [SSTransactionStep.BOX_CLOSED_AFTER_LEFT_OPEN]: 'Compartimento Fechado Após Ficar Aberto',
    [SSTransactionStep.BOX_LEFT_OPEN]: 'Compartimento Deixado Aberto',
    [SSTransactionStep.BOX_ERROR_ON_OPEN_TO_PICK]: 'Erro ao Abrir para Retirada',
    [SSTransactionStep.BOX_CLOSED_AFTER_OPENNED]: 'Compartimento Fechado Após Abertura',
    [SSTransactionStep.WAITING_PAYMENT]: 'Aguardando Pagamento',
    [SSTransactionStep.REMOVED_BY_LOCAL_EXCEPTION]: 'Removida por Exceção Local',
    [SSTransactionStep.BOX_OPEN_TO_DROP]: 'Compartimento Aberto para Entrega',
    [SSTransactionStep.BOX_CLOSED_AFTER_DROP]: 'Compartimento Fechado Após Entrega',
    [SSTransactionStep.BOX_LEFT_OPEN_ON_DROP]: 'Compartimento Deixado Aberto na Entrega',
    [SSTransactionStep.BOX_ERROR_ON_OPEN_TO_DROP]: 'Erro ao Abrir para Entrega',
    [SSTransactionStep.ADD_NEW_PERIOD]: 'Adicionar Novo Período',
    [SSTransactionStep.BOX_TAMPERED]: 'Compartimento Violado',
    [SSTransactionStep.BOX_RESTORED]: 'Compartimento Restaurado',
    [SSTransactionStep.CANCELLED_BY_ADMIN]: "Cancelada pelo Administrador",
    [SSTransactionStep.ADD_EXTENSION_INTERVAL]: "Renovação de Período"
};
//# sourceMappingURL=ss-transaction-steps.enum.js.map