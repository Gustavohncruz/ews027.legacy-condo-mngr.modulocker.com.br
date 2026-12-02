"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LEGACY_DELIVERY_MODE_LABELS = exports.LEGACY_OUT_OF_BOX_STATES = exports.LEGACY_DELIVERY_STATUS = void 0;
exports.legacyDeliveryStatusOf = legacyDeliveryStatusOf;
exports.legacyDeliveryActions = legacyDeliveryActions;
const delivery_actions_enum_1 = require("../../components/ec010.types.modulocker.com.br/ews006/delivery/delivery-actions.enum");
const delivery_types_1 = require("../../components/ec010.types.modulocker.com.br/ews006/delivery/delivery-types");
const transaction_types_1 = require("../../components/ec010.types.modulocker.com.br/ews027/delphi/transaction/types/transaction-types");
exports.LEGACY_DELIVERY_STATUS = {
    WAITING_PICKUP: {
        code: delivery_types_1.DeliveryLifeCycle.WAITING_PICKUP,
        label: 'Aguardando retirada',
        states: [0, 1, 10, 11, 14, 15, 16],
        inBox: true,
    },
    PICKED: {
        code: delivery_types_1.DeliveryLifeCycle.PICKED,
        label: 'Retirada',
        states: [2, 5],
        inBox: false,
    },
    EXPIRED: {
        code: 'EXPIRED',
        label: 'Vencida',
        states: [3, 4],
        inBox: true,
    },
    CANCELED: {
        code: delivery_types_1.DeliveryLifeCycle.CANCELED,
        label: 'Cancelada',
        states: [6, 9, 12],
        inBox: false,
    },
    COLLECTED: {
        code: delivery_types_1.DeliveryLifeCycle.COLLECTED,
        label: 'Coletada',
        states: [13],
        inBox: false,
    },
    DOOR_OPEN: {
        code: delivery_types_1.DeliveryLifeCycle.EXCEPTION_DOOR_LEFT_OPEN,
        label: 'Porta aberta na entrega',
        states: [7, 8],
        inBox: true,
    },
};
function legacyDeliveryStatusOf(state) {
    if (state === null || state === undefined)
        return null;
    const found = Object.keys(exports.LEGACY_DELIVERY_STATUS)
        .find((key) => exports.LEGACY_DELIVERY_STATUS[key].states.includes(Number(state)));
    return found ?? null;
}
exports.LEGACY_OUT_OF_BOX_STATES = Object.values(exports.LEGACY_DELIVERY_STATUS)
    .filter((status) => !status.inBox)
    .flatMap((status) => [...status.states]);
exports.LEGACY_DELIVERY_MODE_LABELS = {
    '0': 'Entrega por nome',
    '1': 'Entrega por unidade',
};
const DOOR_PENDING = new Set([
    transaction_types_1.TransactionStatusLegacy.AGUARDANDO_RESOLUCAO_PORTA,
    transaction_types_1.TransactionStatusLegacy.APROVACAO_PENDENTE_BOX_ABERTO,
]);
const OPEN_ACTIONS = [
    delivery_actions_enum_1.DeliveryActions.CancelDelivery,
    delivery_actions_enum_1.DeliveryActions.Renew,
    delivery_actions_enum_1.DeliveryActions.Collect,
    delivery_actions_enum_1.DeliveryActions.Append,
    delivery_actions_enum_1.DeliveryActions.PickupExtended,
];
function legacyDeliveryActions(state) {
    if (state === null || state === undefined)
        return [];
    if (transaction_types_1.FINISHED_TRANSACTION_STATUSES.has(state))
        return [];
    if (DOOR_PENDING.has(state))
        return [delivery_actions_enum_1.DeliveryActions.Append];
    return OPEN_ACTIONS;
}
//# sourceMappingURL=legacy-delivery-state.js.map