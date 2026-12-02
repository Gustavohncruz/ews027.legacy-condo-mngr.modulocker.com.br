"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AcceptableCodes = exports.MessageBusResponseCode = void 0;
var MessageBusResponseCode;
(function (MessageBusResponseCode) {
    MessageBusResponseCode[MessageBusResponseCode["Ok"] = 200] = "Ok";
    MessageBusResponseCode[MessageBusResponseCode["Created"] = 201] = "Created";
    MessageBusResponseCode[MessageBusResponseCode["NoContent"] = 204] = "NoContent";
    MessageBusResponseCode[MessageBusResponseCode["BadRequest"] = 400] = "BadRequest";
    MessageBusResponseCode[MessageBusResponseCode["Forbidden"] = 403] = "Forbidden";
    MessageBusResponseCode[MessageBusResponseCode["NotFound"] = 404] = "NotFound";
    MessageBusResponseCode[MessageBusResponseCode["RequestTimeout"] = 408] = "RequestTimeout";
    MessageBusResponseCode[MessageBusResponseCode["Conflict"] = 409] = "Conflict";
    MessageBusResponseCode[MessageBusResponseCode["Error"] = 500] = "Error";
})(MessageBusResponseCode || (exports.MessageBusResponseCode = MessageBusResponseCode = {}));
exports.AcceptableCodes = [
    MessageBusResponseCode.Ok,
    MessageBusResponseCode.Created,
    MessageBusResponseCode.NoContent,
    MessageBusResponseCode.Conflict,
];
//# sourceMappingURL=message-bus-response.interface.js.map