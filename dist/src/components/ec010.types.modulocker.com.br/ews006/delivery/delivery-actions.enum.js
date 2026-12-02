"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeliveryFmsStatusActions = exports.DeliveryActions = void 0;
const delivery_types_1 = require("./delivery-types");
var DeliveryActions;
(function (DeliveryActions) {
    DeliveryActions["Renew"] = "Renew";
    DeliveryActions["Collect"] = "Collect";
    DeliveryActions["CancelDelivery"] = "Cancel";
    DeliveryActions["Append"] = "Append";
    DeliveryActions["HandleDelivery"] = "HandleDelivery";
    DeliveryActions["PickupExtended"] = "PickupExtended";
})(DeliveryActions || (exports.DeliveryActions = DeliveryActions = {}));
const ActionsExceptHandleDelivery = [
    DeliveryActions.CancelDelivery,
    DeliveryActions.Collect,
    DeliveryActions.Renew,
    DeliveryActions.Append,
    DeliveryActions.PickupExtended
];
exports.DeliveryFmsStatusActions = new Map([
    [delivery_types_1.DeliveryFsmState.START_FLOW, []],
    [delivery_types_1.DeliveryFsmState.DELIVERY_FINISHED, ActionsExceptHandleDelivery],
    [delivery_types_1.DeliveryFsmState.DELIVERY_NOTIFY_RESIDENT, ActionsExceptHandleDelivery],
    [delivery_types_1.DeliveryFsmState.DELIVERY_NOTIFY_RESIDENT_FAILED, ActionsExceptHandleDelivery],
    [delivery_types_1.DeliveryFsmState.DELIVERY_DOOR_LEFT_OPEN, [DeliveryActions.HandleDelivery]],
    [delivery_types_1.DeliveryFsmState.DELIVERY_NOTIFY_ADMIN_DOOR, [DeliveryActions.HandleDelivery]],
    [delivery_types_1.DeliveryFsmState.DELIVERY_NOTIFY_ADMIN_DOOR_FAILED, [DeliveryActions.HandleDelivery]],
    [delivery_types_1.DeliveryFsmState.DELIVERY_DOOR_ERROR, [DeliveryActions.CancelDelivery]],
    [delivery_types_1.DeliveryFsmState.PICKUP_WAITING, ActionsExceptHandleDelivery],
    [delivery_types_1.DeliveryFsmState.PICKUP_TAMPERED, ActionsExceptHandleDelivery],
    [delivery_types_1.DeliveryFsmState.PICKUP_DOOR_ERROR, ActionsExceptHandleDelivery],
    [delivery_types_1.DeliveryFsmState.PICKUP_EXPIRED, ActionsExceptHandleDelivery],
    [delivery_types_1.DeliveryFsmState.PICKED_ON_REOPEN_INTERVAL, []],
    [delivery_types_1.DeliveryFsmState.PICKED_FINISHED, []],
    [delivery_types_1.DeliveryFsmState.FINISHED_CANCELED, []],
    [delivery_types_1.DeliveryFsmState.FINISHED_COLLECTED, []],
    [delivery_types_1.DeliveryFsmState.LEGACY_PICKUP_RENEW_FAILED, ActionsExceptHandleDelivery],
]);
//# sourceMappingURL=delivery-actions.enum.js.map