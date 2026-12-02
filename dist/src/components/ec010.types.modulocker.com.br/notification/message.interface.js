"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationTypeEnum = exports.NotificationOptionsEnum = void 0;
var NotificationOptionsEnum;
(function (NotificationOptionsEnum) {
    NotificationOptionsEnum[NotificationOptionsEnum["whatsapp"] = 0] = "whatsapp";
    NotificationOptionsEnum[NotificationOptionsEnum["push"] = 1] = "push";
    NotificationOptionsEnum[NotificationOptionsEnum["sms"] = 2] = "sms";
    NotificationOptionsEnum[NotificationOptionsEnum["integrators"] = 3] = "integrators";
    NotificationOptionsEnum[NotificationOptionsEnum["callback"] = 4] = "callback";
})(NotificationOptionsEnum || (exports.NotificationOptionsEnum = NotificationOptionsEnum = {}));
var NotificationTypeEnum;
(function (NotificationTypeEnum) {
    NotificationTypeEnum["newCredential"] = "1";
    NotificationTypeEnum["unlockApp"] = "2";
    NotificationTypeEnum["notificationAlert"] = "3";
    NotificationTypeEnum["postOffice"] = "4";
    NotificationTypeEnum["admAuthorization"] = "5";
})(NotificationTypeEnum || (exports.NotificationTypeEnum = NotificationTypeEnum = {}));
//# sourceMappingURL=message.interface.js.map