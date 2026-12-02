"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlatformIndicatorSeverity = exports.PlatformHealthArea = void 0;
var PlatformHealthArea;
(function (PlatformHealthArea) {
    PlatformHealthArea["DeliveryFsm"] = "delivery-fsm";
    PlatformHealthArea["DeviceOutbox"] = "device-outbox";
    PlatformHealthArea["DeviceInbox"] = "device-inbox";
    PlatformHealthArea["Notification"] = "notification";
})(PlatformHealthArea || (exports.PlatformHealthArea = PlatformHealthArea = {}));
var PlatformIndicatorSeverity;
(function (PlatformIndicatorSeverity) {
    PlatformIndicatorSeverity["Critical"] = "critico";
    PlatformIndicatorSeverity["Warning"] = "atencao";
    PlatformIndicatorSeverity["Info"] = "informativo";
})(PlatformIndicatorSeverity || (exports.PlatformIndicatorSeverity = PlatformIndicatorSeverity = {}));
//# sourceMappingURL=platform-health.enum.js.map