import { DeliveryFsmState } from "./delivery-types";
export declare enum DeliveryActions {
    Renew = "Renew",
    Collect = "Collect",
    CancelDelivery = "Cancel",
    Append = "Append",
    HandleDelivery = "HandleDelivery",
    PickupExtended = "PickupExtended"
}
export declare const DeliveryFmsStatusActions: Map<DeliveryFsmState, DeliveryActions[]>;
