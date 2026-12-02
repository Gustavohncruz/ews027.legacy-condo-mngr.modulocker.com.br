"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PurposeLabel = exports.PayOrderPurpose = exports.CheckoutStatusPublicLabels = exports.CheckoutPublicStatus = exports.CheckoutStatusLabels = exports.CheckoutStatus = exports.PaymentTypeLabels = exports.PaymentType = void 0;
var PaymentType;
(function (PaymentType) {
    PaymentType[PaymentType["Pix"] = 0] = "Pix";
    PaymentType[PaymentType["Debit"] = 1] = "Debit";
    PaymentType[PaymentType["Credit"] = 2] = "Credit";
})(PaymentType || (exports.PaymentType = PaymentType = {}));
exports.PaymentTypeLabels = {
    [PaymentType.Pix]: 'PIX',
    [PaymentType.Debit]: 'Cartão de Débito',
    [PaymentType.Credit]: 'Cartão de Crédito'
};
var CheckoutStatus;
(function (CheckoutStatus) {
    CheckoutStatus[CheckoutStatus["WaitingPayment"] = 0] = "WaitingPayment";
    CheckoutStatus[CheckoutStatus["PaymentReceived"] = 1] = "PaymentReceived";
    CheckoutStatus[CheckoutStatus["FailedToRequestPayment"] = 2] = "FailedToRequestPayment";
    CheckoutStatus[CheckoutStatus["FailedToReceive"] = 3] = "FailedToReceive";
    CheckoutStatus[CheckoutStatus["WaitingDevolving"] = 4] = "WaitingDevolving";
    CheckoutStatus[CheckoutStatus["Devolved"] = 5] = "Devolved";
})(CheckoutStatus || (exports.CheckoutStatus = CheckoutStatus = {}));
exports.CheckoutStatusLabels = {
    [CheckoutStatus.WaitingPayment]: 'Aguardando Pagamento',
    [CheckoutStatus.PaymentReceived]: 'Pagamento Recebido',
    [CheckoutStatus.FailedToRequestPayment]: 'Falha ao Solicitar Pagamento',
    [CheckoutStatus.FailedToReceive]: 'Pagamento não Recebido',
    [CheckoutStatus.WaitingDevolving]: 'Processando Estorno',
    [CheckoutStatus.Devolved]: 'Devolvido'
};
var CheckoutPublicStatus;
(function (CheckoutPublicStatus) {
    CheckoutPublicStatus[CheckoutPublicStatus["WaitingPayment"] = 0] = "WaitingPayment";
    CheckoutPublicStatus[CheckoutPublicStatus["PaymentReceived"] = 1] = "PaymentReceived";
    CheckoutPublicStatus[CheckoutPublicStatus["FailedToReceive"] = 3] = "FailedToReceive";
    CheckoutPublicStatus[CheckoutPublicStatus["WaitingDevolving"] = 4] = "WaitingDevolving";
    CheckoutPublicStatus[CheckoutPublicStatus["Devolved"] = 5] = "Devolved";
})(CheckoutPublicStatus || (exports.CheckoutPublicStatus = CheckoutPublicStatus = {}));
exports.CheckoutStatusPublicLabels = {
    [CheckoutStatus.WaitingPayment]: 'Aguardando Pagamento',
    [CheckoutStatus.PaymentReceived]: 'Pagamento Recebido',
    [CheckoutStatus.FailedToRequestPayment]: 'Falha ao Solicitar Pagamento',
    [CheckoutStatus.FailedToReceive]: 'Pagamento não Recebido',
    [CheckoutStatus.WaitingDevolving]: 'Processando Estorno',
    [CheckoutStatus.Devolved]: 'Devolvido'
};
var PayOrderPurpose;
(function (PayOrderPurpose) {
    PayOrderPurpose[PayOrderPurpose["Location"] = 0] = "Location";
    PayOrderPurpose[PayOrderPurpose["ExtraTax"] = 1] = "ExtraTax";
})(PayOrderPurpose || (exports.PayOrderPurpose = PayOrderPurpose = {}));
var PurposeLabel;
(function (PurposeLabel) {
    PurposeLabel["Location"] = "Loca\u00E7\u00E3o";
    PurposeLabel["ExtraTax"] = "Tarifa Adicional";
})(PurposeLabel || (exports.PurposeLabel = PurposeLabel = {}));
//# sourceMappingURL=checkout-request.interface.js.map