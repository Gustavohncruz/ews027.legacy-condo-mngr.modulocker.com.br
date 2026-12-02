import { DeliveryFsmState } from "./delivery-types";

export enum DeliveryActions {
    Renew = 'Renew',
    Collect = 'Collect',
    CancelDelivery = 'Cancel',
    Append = 'Append',
    HandleDelivery = 'HandleDelivery',
    /** QR offline de retirada que estende o prazo na primeira apresentação (Renovar e retirar). */
    PickupExtended = 'PickupExtended'
}

const ActionsExceptHandleDelivery: DeliveryActions[] = [
    DeliveryActions.CancelDelivery,
    DeliveryActions.Collect,
    DeliveryActions.Renew,
    DeliveryActions.Append,
    DeliveryActions.PickupExtended
];

export const DeliveryFmsStatusActions: Map<DeliveryFsmState, DeliveryActions[]> = new Map([
    /* ━━━ START ━━━ */
    [DeliveryFsmState.START_FLOW, []],

    /* ━━━ DELIVERY ━━━ */
    [DeliveryFsmState.DELIVERY_FINISHED, ActionsExceptHandleDelivery],
    [DeliveryFsmState.DELIVERY_NOTIFY_RESIDENT, ActionsExceptHandleDelivery],
    [DeliveryFsmState.DELIVERY_NOTIFY_RESIDENT_FAILED, ActionsExceptHandleDelivery],
    [DeliveryFsmState.DELIVERY_DOOR_LEFT_OPEN, [DeliveryActions.HandleDelivery]],
    [DeliveryFsmState.DELIVERY_NOTIFY_ADMIN_DOOR, [DeliveryActions.HandleDelivery]],
    [DeliveryFsmState.DELIVERY_NOTIFY_ADMIN_DOOR_FAILED, [DeliveryActions.HandleDelivery]],
    [DeliveryFsmState.DELIVERY_DOOR_ERROR, [DeliveryActions.CancelDelivery]],

    /* ━━━ PICKUP ━━━ */
    [DeliveryFsmState.PICKUP_WAITING, ActionsExceptHandleDelivery],
    [DeliveryFsmState.PICKUP_TAMPERED, ActionsExceptHandleDelivery],
    [DeliveryFsmState.PICKUP_DOOR_ERROR, ActionsExceptHandleDelivery],
    [DeliveryFsmState.PICKUP_EXPIRED, ActionsExceptHandleDelivery],

    /* ━━━ PICKED ━━━ */
    [DeliveryFsmState.PICKED_ON_REOPEN_INTERVAL, []],
    [DeliveryFsmState.PICKED_FINISHED, []],

    /* ━━━ FINISHED ━━━ */
    [DeliveryFsmState.FINISHED_CANCELED, []],
    [DeliveryFsmState.FINISHED_COLLECTED, []],

    /* ━━━ LEGACY PICKUP RENEW FAILED (sinalizador transparente) ━━━ */
    [DeliveryFsmState.LEGACY_PICKUP_RENEW_FAILED, ActionsExceptHandleDelivery],
])