"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QrCodeState = exports.ServiceQrCodeTypesLabels = exports.ServiceQrCodeTypes = void 0;
var ServiceQrCodeTypes;
(function (ServiceQrCodeTypes) {
    ServiceQrCodeTypes[ServiceQrCodeTypes["condoManagerLogin"] = 0] = "condoManagerLogin";
    ServiceQrCodeTypes[ServiceQrCodeTypes["serviceLogin"] = 1] = "serviceLogin";
    ServiceQrCodeTypes[ServiceQrCodeTypes["emergencialBoxOpen"] = 2] = "emergencialBoxOpen";
    ServiceQrCodeTypes[ServiceQrCodeTypes["emergencialColumnOpen"] = 3] = "emergencialColumnOpen";
    ServiceQrCodeTypes[ServiceQrCodeTypes["sirenTurnOff"] = 4] = "sirenTurnOff";
})(ServiceQrCodeTypes || (exports.ServiceQrCodeTypes = ServiceQrCodeTypes = {}));
var ServiceQrCodeTypesLabels;
(function (ServiceQrCodeTypesLabels) {
    ServiceQrCodeTypesLabels["condoManagerLogin"] = "Login manager";
    ServiceQrCodeTypesLabels["serviceLogin"] = "Login servi\u00E7o";
    ServiceQrCodeTypesLabels["emergencialBoxOpen"] = "Abertura emergencial de Box";
    ServiceQrCodeTypesLabels["emergencialColumnOpen"] = "Abertura emergencial de coluna";
    ServiceQrCodeTypesLabels["sirenTurnOff"] = "Sirene desligada";
})(ServiceQrCodeTypesLabels || (exports.ServiceQrCodeTypesLabels = ServiceQrCodeTypesLabels = {}));
var QrCodeState;
(function (QrCodeState) {
    QrCodeState[QrCodeState["pending"] = 0] = "pending";
    QrCodeState[QrCodeState["success"] = 1] = "success";
    QrCodeState[QrCodeState["errorOnSend"] = 2] = "errorOnSend";
})(QrCodeState || (exports.QrCodeState = QrCodeState = {}));
//# sourceMappingURL=service-qrcodes.interface.js.map