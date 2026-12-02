"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentStateLabelsEnum = exports.PaymentStateEnum = exports.PaymentMethodLabelsEnum = exports.PaymentMethodEnum = void 0;
var PaymentMethodEnum;
(function (PaymentMethodEnum) {
    PaymentMethodEnum[PaymentMethodEnum["pagbank"] = 0] = "pagbank";
})(PaymentMethodEnum || (exports.PaymentMethodEnum = PaymentMethodEnum = {}));
var PaymentMethodLabelsEnum;
(function (PaymentMethodLabelsEnum) {
    PaymentMethodLabelsEnum["pagbank"] = "Pagbank";
})(PaymentMethodLabelsEnum || (exports.PaymentMethodLabelsEnum = PaymentMethodLabelsEnum = {}));
var PaymentStateEnum;
(function (PaymentStateEnum) {
    PaymentStateEnum[PaymentStateEnum["waitingToCreate"] = 0] = "waitingToCreate";
    PaymentStateEnum[PaymentStateEnum["errorToCreate"] = 1] = "errorToCreate";
    PaymentStateEnum[PaymentStateEnum["waitingPayment"] = 2] = "waitingPayment";
    PaymentStateEnum[PaymentStateEnum["paymentExpired"] = 3] = "paymentExpired";
    PaymentStateEnum[PaymentStateEnum["payed"] = 4] = "payed";
})(PaymentStateEnum || (exports.PaymentStateEnum = PaymentStateEnum = {}));
var PaymentStateLabelsEnum;
(function (PaymentStateLabelsEnum) {
    PaymentStateLabelsEnum["waitingToCreate"] = "Aguardando cria\u00E7\u00E3o";
    PaymentStateLabelsEnum["error"] = "Falha no pagamento";
    PaymentStateLabelsEnum["waitingPayment"] = "Aguardando pagamento";
    PaymentStateLabelsEnum["payed"] = "Pago";
})(PaymentStateLabelsEnum || (exports.PaymentStateLabelsEnum = PaymentStateLabelsEnum = {}));
//# sourceMappingURL=order.interface.js.map