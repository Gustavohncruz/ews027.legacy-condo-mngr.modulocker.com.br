"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ModulockerSirenState = exports.ModulockerNetworkType = exports.ModulockerDevicesCommState = exports.BoxDoorState = void 0;
var BoxDoorState;
(function (BoxDoorState) {
    BoxDoorState[BoxDoorState["CLOSED"] = 0] = "CLOSED";
    BoxDoorState[BoxDoorState["OPENED"] = 1] = "OPENED";
})(BoxDoorState || (exports.BoxDoorState = BoxDoorState = {}));
var ModulockerDevicesCommState;
(function (ModulockerDevicesCommState) {
    ModulockerDevicesCommState[ModulockerDevicesCommState["ONLINE"] = 0] = "ONLINE";
    ModulockerDevicesCommState[ModulockerDevicesCommState["OFFLINE"] = 1] = "OFFLINE";
})(ModulockerDevicesCommState || (exports.ModulockerDevicesCommState = ModulockerDevicesCommState = {}));
var ModulockerNetworkType;
(function (ModulockerNetworkType) {
    ModulockerNetworkType[ModulockerNetworkType["mobile"] = 0] = "mobile";
    ModulockerNetworkType[ModulockerNetworkType["wifi"] = 1] = "wifi";
    ModulockerNetworkType[ModulockerNetworkType["ethernet"] = 2] = "ethernet";
})(ModulockerNetworkType || (exports.ModulockerNetworkType = ModulockerNetworkType = {}));
var ModulockerSirenState;
(function (ModulockerSirenState) {
    ModulockerSirenState[ModulockerSirenState["off"] = 0] = "off";
    ModulockerSirenState[ModulockerSirenState["ringing"] = 1] = "ringing";
})(ModulockerSirenState || (exports.ModulockerSirenState = ModulockerSirenState = {}));
//# sourceMappingURL=modulocker-status.interface.js.map