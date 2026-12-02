"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EfipayPixStatus = void 0;
var EfipayPixStatus;
(function (EfipayPixStatus) {
    EfipayPixStatus[EfipayPixStatus["Pending"] = 0] = "Pending";
    EfipayPixStatus[EfipayPixStatus["Created"] = 1] = "Created";
    EfipayPixStatus[EfipayPixStatus["WaitingPayment"] = 2] = "WaitingPayment";
    EfipayPixStatus[EfipayPixStatus["Paid"] = 3] = "Paid";
    EfipayPixStatus[EfipayPixStatus["Canceled"] = 4] = "Canceled";
    EfipayPixStatus[EfipayPixStatus["Devolved"] = 5] = "Devolved";
    EfipayPixStatus[EfipayPixStatus["NotPaidAndCanceled"] = 6] = "NotPaidAndCanceled";
    EfipayPixStatus[EfipayPixStatus["ErrorOnCreateOnBank"] = 7] = "ErrorOnCreateOnBank";
    EfipayPixStatus[EfipayPixStatus["FirstSubmission"] = 8] = "FirstSubmission";
    EfipayPixStatus[EfipayPixStatus["WaitingDevolving"] = 9] = "WaitingDevolving";
})(EfipayPixStatus || (exports.EfipayPixStatus = EfipayPixStatus = {}));
//# sourceMappingURL=efipay-pix-status.enum.js.map