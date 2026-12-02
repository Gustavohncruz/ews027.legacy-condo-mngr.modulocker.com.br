"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.INSPECTION_GUEST_NAME_MAX_LENGTH = exports.PICKUP_EXTENDED_CREDITS = exports.AlarmCommandAction = void 0;
var AlarmCommandAction;
(function (AlarmCommandAction) {
    AlarmCommandAction[AlarmCommandAction["STATUS"] = 1] = "STATUS";
    AlarmCommandAction[AlarmCommandAction["REARM"] = 2] = "REARM";
    AlarmCommandAction[AlarmCommandAction["DISABLE"] = 3] = "DISABLE";
    AlarmCommandAction[AlarmCommandAction["INHIBIT_SIREN"] = 4] = "INHIBIT_SIREN";
})(AlarmCommandAction || (exports.AlarmCommandAction = AlarmCommandAction = {}));
exports.PICKUP_EXTENDED_CREDITS = 100;
exports.INSPECTION_GUEST_NAME_MAX_LENGTH = 16;
//# sourceMappingURL=blob-interfaces.js.map