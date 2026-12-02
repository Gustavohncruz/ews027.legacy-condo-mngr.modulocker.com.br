"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElginCheckoutStepEnum = void 0;
var ElginCheckoutStepEnum;
(function (ElginCheckoutStepEnum) {
    ElginCheckoutStepEnum["ReceiveRequest"] = "RECEIVE_REQUEST";
    ElginCheckoutStepEnum["RequestOnProvider"] = "REQUEST_ON_PROVIDER";
    ElginCheckoutStepEnum["ProviderAccepted"] = "PROVIDER_ACCEPTED";
    ElginCheckoutStepEnum["ProviderRejected"] = "PROVIDER_REJECTED";
    ElginCheckoutStepEnum["WaitingPayment"] = "WAITING_PAYMENT";
    ElginCheckoutStepEnum["Paid"] = "PAID";
    ElginCheckoutStepEnum["NotPaid"] = "NOT_PAID";
    ElginCheckoutStepEnum["ErrorOnProcess"] = "ERROR_ON_PROCESS";
    ElginCheckoutStepEnum["Canceled"] = "CANCELED";
    ElginCheckoutStepEnum["ServerError"] = "SERVER_ERROR";
})(ElginCheckoutStepEnum || (exports.ElginCheckoutStepEnum = ElginCheckoutStepEnum = {}));
//# sourceMappingURL=elgin-checkout-step.enum.js.map