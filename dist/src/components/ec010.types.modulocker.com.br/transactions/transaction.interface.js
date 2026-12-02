"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.appPendingPubStates = exports.UserTransactionStatesLabels = exports.UserTransactionStates = exports.getPublicStateName = exports.TransactionPublicStates = exports.TransactionPublicStatesRaw = exports.TransactionStatesLabels = exports.TransactionPendingOperations = exports.TransactionFinalStates = exports.ActiveTransactionStates = exports.TransactionStates = exports.TransactionPickMode = void 0;
var TransactionPickMode;
(function (TransactionPickMode) {
    TransactionPickMode[TransactionPickMode["admin"] = 0] = "admin";
    TransactionPickMode[TransactionPickMode["resident"] = 1] = "resident";
})(TransactionPickMode || (exports.TransactionPickMode = TransactionPickMode = {}));
var TransactionStates;
(function (TransactionStates) {
    TransactionStates[TransactionStates["BeginCreated"] = 0] = "BeginCreated";
    TransactionStates[TransactionStates["JustCreated"] = 1] = "JustCreated";
    TransactionStates[TransactionStates["WaitingDoorCloseOnDelivery"] = 2] = "WaitingDoorCloseOnDelivery";
    TransactionStates[TransactionStates["WaitingNotifyResident"] = 4] = "WaitingNotifyResident";
    TransactionStates[TransactionStates["ErrorOnNotifyResident"] = 5] = "ErrorOnNotifyResident";
    TransactionStates[TransactionStates["WaitingPickup"] = 6] = "WaitingPickup";
    TransactionStates[TransactionStates["TamperdonWaitingPickup"] = 7] = "TamperdonWaitingPickup";
    TransactionStates[TransactionStates["NotifyExpired"] = 8] = "NotifyExpired";
    TransactionStates[TransactionStates["ExpiredOnPickup"] = 9] = "ExpiredOnPickup";
    TransactionStates[TransactionStates["ErrorOnDoorOpenOnPickup"] = 11] = "ErrorOnDoorOpenOnPickup";
    TransactionStates[TransactionStates["Picked"] = 12] = "Picked";
    TransactionStates[TransactionStates["DoorLeftOpenOnPickup"] = 13] = "DoorLeftOpenOnPickup";
    TransactionStates[TransactionStates["FinishedPickedByAdmin"] = 14] = "FinishedPickedByAdmin";
    TransactionStates[TransactionStates["FinishedPickedByResident"] = 15] = "FinishedPickedByResident";
    TransactionStates[TransactionStates["FinishedForced"] = 16] = "FinishedForced";
    TransactionStates[TransactionStates["SendActionCanceling"] = 17] = "SendActionCanceling";
    TransactionStates[TransactionStates["WaitingActionReplyForCanceling"] = 18] = "WaitingActionReplyForCanceling";
    TransactionStates[TransactionStates["ErrorOnCanceling"] = 19] = "ErrorOnCanceling";
    TransactionStates[TransactionStates["WaitingAckForCanceling"] = 20] = "WaitingAckForCanceling";
    TransactionStates[TransactionStates["SendActionResolveDoor"] = 21] = "SendActionResolveDoor";
    TransactionStates[TransactionStates["WaitingActionReplyForResolveDoor"] = 22] = "WaitingActionReplyForResolveDoor";
    TransactionStates[TransactionStates["ErrorOnActionResolveDoor"] = 23] = "ErrorOnActionResolveDoor";
    TransactionStates[TransactionStates["WaitingAckForDoorResolve"] = 24] = "WaitingAckForDoorResolve";
    TransactionStates[TransactionStates["SendActionResolveTransaction"] = 25] = "SendActionResolveTransaction";
    TransactionStates[TransactionStates["WaitingActionReplyForResolveTransaction"] = 26] = "WaitingActionReplyForResolveTransaction";
    TransactionStates[TransactionStates["ErrorOnActionReplyResolveTransaction"] = 27] = "ErrorOnActionReplyResolveTransaction";
    TransactionStates[TransactionStates["WaitingAckForResolveTransaction"] = 28] = "WaitingAckForResolveTransaction";
    TransactionStates[TransactionStates["SendActionToRenewTransaction"] = 29] = "SendActionToRenewTransaction";
    TransactionStates[TransactionStates["WaitingActionReplyForRenewTransaction"] = 30] = "WaitingActionReplyForRenewTransaction";
    TransactionStates[TransactionStates["ErrorOnRenewTransaction"] = 31] = "ErrorOnRenewTransaction";
    TransactionStates[TransactionStates["WaitingAckForRenewTransaction"] = 32] = "WaitingAckForRenewTransaction";
    TransactionStates[TransactionStates["WaitingCollect"] = 33] = "WaitingCollect";
    TransactionStates[TransactionStates["ErrorOnCreateCollect"] = 34] = "ErrorOnCreateCollect";
    TransactionStates[TransactionStates["SendActionToCollect"] = 35] = "SendActionToCollect";
    TransactionStates[TransactionStates["WaitingActionReplyForCollection"] = 36] = "WaitingActionReplyForCollection";
    TransactionStates[TransactionStates["ErrorOnSendCollect"] = 37] = "ErrorOnSendCollect";
    TransactionStates[TransactionStates["WaitingAckForCollect"] = 38] = "WaitingAckForCollect";
    TransactionStates[TransactionStates["FinishedCollected"] = 39] = "FinishedCollected";
    TransactionStates[TransactionStates["ExpiredCollect"] = 40] = "ExpiredCollect";
    TransactionStates[TransactionStates["CorreiosCanceledByCarteiro"] = 41] = "CorreiosCanceledByCarteiro";
    TransactionStates[TransactionStates["CorreiosCanceledByCondoManager"] = 42] = "CorreiosCanceledByCondoManager";
})(TransactionStates || (exports.TransactionStates = TransactionStates = {}));
exports.ActiveTransactionStates = [
    TransactionStates.BeginCreated,
    TransactionStates.JustCreated,
    TransactionStates.WaitingDoorCloseOnDelivery,
    TransactionStates.WaitingNotifyResident,
    TransactionStates.ErrorOnNotifyResident,
    TransactionStates.WaitingPickup,
    TransactionStates.TamperdonWaitingPickup,
    TransactionStates.NotifyExpired,
    TransactionStates.ExpiredOnPickup,
    TransactionStates.ErrorOnDoorOpenOnPickup,
    TransactionStates.Picked,
    TransactionStates.DoorLeftOpenOnPickup,
    TransactionStates.SendActionCanceling,
    TransactionStates.WaitingActionReplyForCanceling,
    TransactionStates.ErrorOnCanceling,
    TransactionStates.WaitingAckForCanceling,
    TransactionStates.SendActionResolveDoor,
    TransactionStates.WaitingActionReplyForResolveDoor,
    TransactionStates.ErrorOnActionResolveDoor,
    TransactionStates.WaitingAckForDoorResolve,
    TransactionStates.SendActionResolveTransaction,
    TransactionStates.WaitingActionReplyForResolveTransaction,
    TransactionStates.ErrorOnActionReplyResolveTransaction,
    TransactionStates.WaitingAckForResolveTransaction,
    TransactionStates.SendActionToRenewTransaction,
    TransactionStates.WaitingActionReplyForRenewTransaction,
    TransactionStates.ErrorOnRenewTransaction,
    TransactionStates.WaitingAckForRenewTransaction,
    TransactionStates.WaitingCollect,
    TransactionStates.ErrorOnCreateCollect,
    TransactionStates.SendActionToCollect,
    TransactionStates.WaitingActionReplyForCollection,
    TransactionStates.ErrorOnSendCollect,
    TransactionStates.WaitingAckForCollect,
    TransactionStates.ExpiredCollect
];
exports.TransactionFinalStates = [
    TransactionStates.FinishedForced,
    TransactionStates.FinishedPickedByAdmin,
    TransactionStates.FinishedPickedByResident,
    TransactionStates.FinishedForced,
    TransactionStates.FinishedCollected,
    TransactionStates.Picked,
    TransactionStates.FinishedCollected,
    TransactionStates.CorreiosCanceledByCarteiro,
    TransactionStates.CorreiosCanceledByCondoManager
];
exports.TransactionPendingOperations = [
    TransactionStates.SendActionCanceling,
    TransactionStates.WaitingActionReplyForCanceling,
    TransactionStates.WaitingAckForCanceling,
    TransactionStates.SendActionResolveDoor,
    TransactionStates.WaitingActionReplyForResolveDoor,
    TransactionStates.WaitingAckForDoorResolve,
    TransactionStates.SendActionResolveTransaction,
    TransactionStates.WaitingActionReplyForResolveTransaction,
    TransactionStates.WaitingAckForResolveTransaction,
    TransactionStates.SendActionToRenewTransaction,
    TransactionStates.WaitingActionReplyForRenewTransaction,
    TransactionStates.WaitingAckForRenewTransaction,
    TransactionStates.SendActionToCollect,
    TransactionStates.WaitingActionReplyForCollection,
    TransactionStates.WaitingAckForCollect,
];
var TransactionStatesLabels;
(function (TransactionStatesLabels) {
    TransactionStatesLabels["BeginCreated"] = "Iniciando transa\u00E7\u00E3o";
    TransactionStatesLabels["JustCreated"] = "Transa\u00E7\u00E3o criada";
    TransactionStatesLabels["WaitingDoorCloseOnDelivery"] = "Aguardando fechamento da porta";
    TransactionStatesLabels["WaitingNotifyResident"] = "Notificando destinat\u00E1rio";
    TransactionStatesLabels["ErrorOnNotifyResident"] = "Erro ao notificar destinat\u00E1rio";
    TransactionStatesLabels["WaitingPickup"] = "A retirar";
    TransactionStatesLabels["TamperdonWaitingPickup"] = "Violado";
    TransactionStatesLabels["NotifyExpired"] = "Notifica\u00E7\u00E3o expirada";
    TransactionStatesLabels["ExpiredOnPickup"] = "Prazo de retirada expirado";
    TransactionStatesLabels["ErrorOnDoorOpenOnPickup"] = "Erro ao abrir a porta na retirada";
    TransactionStatesLabels["Picked"] = "Retirado";
    TransactionStatesLabels["DoorLeftOpenOnPickup"] = "Porta aberta ap\u00F3s a retirada";
    TransactionStatesLabels["FinishedPickedByAdmin"] = "Retirado pelo admin";
    TransactionStatesLabels["FinishedPickedByResident"] = "Retirado pelo destinat\u00E1rio";
    TransactionStatesLabels["FinishedForced"] = "Cancelada";
    TransactionStatesLabels["SendActionCanceling"] = "Enviando cancelamento (1)";
    TransactionStatesLabels["WaitingActionReplyForCanceling"] = "Enviando cancelamento (2)";
    TransactionStatesLabels["ErrorOnCanceling"] = "Erro ao cancelar";
    TransactionStatesLabels["WaitingAckForCanceling"] = "Enviando cancelamento (3)";
    TransactionStatesLabels["SendActionResolveDoor"] = "Enviando resolu\u00E7\u00E3o da porta (1)";
    TransactionStatesLabels["WaitingActionReplyForResolveDoor"] = "Enviando resolu\u00E7\u00E3o da porta (2)";
    TransactionStatesLabels["ErrorOnActionResolveDoor"] = "Erro ao resolver a porta";
    TransactionStatesLabels["WaitingAckForDoorResolve"] = "Enviando resolu\u00E7\u00E3o da porta (3)";
    TransactionStatesLabels["SendActionResolveTransaction"] = "Enviando resolu\u00E7\u00E3o da transa\u00E7\u00E3o (1)";
    TransactionStatesLabels["WaitingActionReplyForResolveTransaction"] = "Enviando a resolu\u00E7\u00E3o da transa\u00E7\u00E3o (2)";
    TransactionStatesLabels["ErrorOnActionReplyResolveTransaction"] = "Erro ao resolver a transa\u00E7\u00E3o";
    TransactionStatesLabels["WaitingAckForResolveTransaction"] = "Enviando a resolu\u00E7\u00E3o da transa\u00E7\u00E3o (3)";
    TransactionStatesLabels["SendActionToRenewTransaction"] = "Enviando renova\u00E7\u00E3o (1)";
    TransactionStatesLabels["WaitingActionReplyForRenewTransaction"] = "Enviando a renova\u00E7\u00E3o (2)";
    TransactionStatesLabels["ErrorOnRenewTransaction"] = "Erro ao renovar";
    TransactionStatesLabels["WaitingAckForRenewTransaction"] = "Enviando a renova\u00E7\u00E3o (3)";
    TransactionStatesLabels["WaitingCollect"] = "A coletar";
    TransactionStatesLabels["ErrorOnCreateCollect"] = "Erro ao criar coleta";
    TransactionStatesLabels["SendActionToCollect"] = "Enviando coleta (1)";
    TransactionStatesLabels["WaitingActionReplyForCollection"] = "Enviando coleta (2)";
    TransactionStatesLabels["ErrorOnSendCollect"] = "Erro ao criar coleta";
    TransactionStatesLabels["WaitingAckForCollect"] = "Enviando coleta (3)";
    TransactionStatesLabels["FinishedCollected"] = "Coletado";
    TransactionStatesLabels["ExpiredCollect"] = "Coleta expirada";
    TransactionStatesLabels["CorreiosCanceledByCarteiro"] = "Cancelada pelo Carteiro";
    TransactionStatesLabels["CorreiosCanceledByCondoManager"] = "Cancelada pelo S\u00EDndico";
})(TransactionStatesLabels || (exports.TransactionStatesLabels = TransactionStatesLabels = {}));
var TransactionPublicStatesRaw;
(function (TransactionPublicStatesRaw) {
    TransactionPublicStatesRaw["to_pick"] = "to_pick";
    TransactionPublicStatesRaw["picked"] = "picked";
    TransactionPublicStatesRaw["to_collect"] = "to_collect";
    TransactionPublicStatesRaw["expired_collect"] = "expired_collect";
    TransactionPublicStatesRaw["collected"] = "collected";
    TransactionPublicStatesRaw["expired"] = "expired";
    TransactionPublicStatesRaw["pending"] = "pending";
    TransactionPublicStatesRaw["finished"] = "finished";
    TransactionPublicStatesRaw["tampered"] = "tampered";
})(TransactionPublicStatesRaw || (exports.TransactionPublicStatesRaw = TransactionPublicStatesRaw = {}));
var TransactionPublicStates;
(function (TransactionPublicStates) {
    TransactionPublicStates["to_pick"] = "A retirar";
    TransactionPublicStates["picked"] = "Retirada";
    TransactionPublicStates["to_collect"] = "A coletar";
    TransactionPublicStates["expired_collect"] = "Coleta Expirada";
    TransactionPublicStates["collected"] = "Coletada";
    TransactionPublicStates["expired"] = "Expirada";
    TransactionPublicStates["pending"] = "Pendente";
    TransactionPublicStates["finished"] = "Finalizada";
    TransactionPublicStates["tampered"] = "Violada";
})(TransactionPublicStates || (exports.TransactionPublicStates = TransactionPublicStates = {}));
const getPublicStateName = (state) => {
    switch (state) {
        case TransactionPublicStates.to_pick: return 'A retirar';
        case TransactionPublicStates.picked: return 'Retirada';
        case TransactionPublicStates.to_collect: return 'A coletar';
        case TransactionPublicStates.collected: return 'Coletada';
        case TransactionPublicStates.expired_collect: 'Coleta Expirada';
        case TransactionPublicStates.expired: return 'Expirada';
        case TransactionPublicStates.pending: return 'Pendente';
        case TransactionPublicStates.finished: return 'Finalizada';
        case TransactionPublicStates.tampered: return 'Violado';
    }
};
exports.getPublicStateName = getPublicStateName;
var UserTransactionStates;
(function (UserTransactionStates) {
    UserTransactionStates["cancelled"] = "cancelled";
    UserTransactionStates["to_pick"] = "to_pick";
    UserTransactionStates["picked"] = "picked";
    UserTransactionStates["expired"] = "expired";
    UserTransactionStates["door_left_open_on_delivery"] = "door_left_open_on_delivery";
    UserTransactionStates["tampered"] = "tampered";
    UserTransactionStates["waiting_collect"] = "waiting_collect";
    UserTransactionStates["error_open_door"] = "error_open_to_pick";
    UserTransactionStates["canceled"] = "canceled";
    UserTransactionStates["collected"] = "collected";
    UserTransactionStates["expired_collect"] = "expired_collect";
})(UserTransactionStates || (exports.UserTransactionStates = UserTransactionStates = {}));
var UserTransactionStatesLabels;
(function (UserTransactionStatesLabels) {
    UserTransactionStatesLabels["cancelled"] = "Cancelada";
    UserTransactionStatesLabels["to_pick"] = "A retirar";
    UserTransactionStatesLabels["picked"] = "J\u00E1 retirou";
    UserTransactionStatesLabels["expired"] = "Expirada";
    UserTransactionStatesLabels["to_collect"] = "A Coletar";
    UserTransactionStatesLabels["collected"] = "Coletada";
    UserTransactionStatesLabels["expired_collect"] = "Coleta expirada";
})(UserTransactionStatesLabels || (exports.UserTransactionStatesLabels = UserTransactionStatesLabels = {}));
const appPendingPubStates = () => {
    return [
        TransactionPublicStates.expired,
        TransactionPublicStates.to_pick
    ];
};
exports.appPendingPubStates = appPendingPubStates;
//# sourceMappingURL=transaction.interface.js.map