"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FsmToLegacyMapper = void 0;
const delivery_types_1 = require("../../../../ews006/delivery/delivery-types");
const transaction_types_1 = require("./transaction-types");
exports.FsmToLegacyMapper = {
    [delivery_types_1.DeliveryFsmState.START_FLOW]: transaction_types_1.TransactionStatusLegacy.AGUARDANDO_RESOLUCAO_PORTA,
    [delivery_types_1.DeliveryFsmState.DELIVERY_FINISHED]: transaction_types_1.TransactionStatusLegacy.AGUARDANDO_RETIRADA,
    [delivery_types_1.DeliveryFsmState.DELIVERY_LEGACY_NOTIFY]: transaction_types_1.TransactionStatusLegacy.AGUARDANDO_RETIRADA,
    [delivery_types_1.DeliveryFsmState.DELIVERY_NOTIFY_RESIDENT]: transaction_types_1.TransactionStatusLegacy.AGUARDANDO_RETIRADA,
    [delivery_types_1.DeliveryFsmState.DELIVERY_NOTIFY_RESIDENT_FAILED]: transaction_types_1.TransactionStatusLegacy.AGUARDANDO_RETIRADA,
    [delivery_types_1.DeliveryFsmState.PICKUP_WAITING]: transaction_types_1.TransactionStatusLegacy.AGUARDANDO_RETIRADA,
    [delivery_types_1.DeliveryFsmState.PICKUP_TAMPERED]: transaction_types_1.TransactionStatusLegacy.AGUARDANDO_RETIRADA,
    [delivery_types_1.DeliveryFsmState.PICKUP_DOOR_ERROR]: transaction_types_1.TransactionStatusLegacy.AGUARDANDO_RETIRADA,
    [delivery_types_1.DeliveryFsmState.DELIVERY_DOOR_LEFT_OPEN]: transaction_types_1.TransactionStatusLegacy.APROVACAO_PENDENTE_BOX_ABERTO,
    [delivery_types_1.DeliveryFsmState.DELIVERY_NOTIFY_ADMIN_DOOR]: transaction_types_1.TransactionStatusLegacy.APROVACAO_PENDENTE_BOX_ABERTO,
    [delivery_types_1.DeliveryFsmState.DELIVERY_NOTIFY_ADMIN_DOOR_FAILED]: transaction_types_1.TransactionStatusLegacy.APROVACAO_PENDENTE_BOX_ABERTO,
    [delivery_types_1.DeliveryFsmState.DELIVERY_DOOR_ERROR]: transaction_types_1.TransactionStatusLegacy.AGUARDANDO_RESOLUCAO_PORTA,
    [delivery_types_1.DeliveryFsmState.PICKUP_EXPIRED]: transaction_types_1.TransactionStatusLegacy.EXPIRADA,
    [delivery_types_1.DeliveryFsmState.PICKED_ON_REOPEN_INTERVAL]: transaction_types_1.TransactionStatusLegacy.FINALIZADA,
    [delivery_types_1.DeliveryFsmState.PICKED_FINISHED]: transaction_types_1.TransactionStatusLegacy.FINALIZADA,
    [delivery_types_1.DeliveryFsmState.FINISHED_CANCELED]: transaction_types_1.TransactionStatusLegacy.CANCELADA_APP,
    [delivery_types_1.DeliveryFsmState.FINISHED_COLLECTED]: transaction_types_1.TransactionStatusLegacy.COLETADA,
    [delivery_types_1.DeliveryFsmState.DELIVERY_NOTIFY_RESIDENT_LEGACY_SYNC_FAILED]: transaction_types_1.TransactionStatusLegacy.AGUARDANDO_RETIRADA,
    [delivery_types_1.DeliveryFsmState.PICKUP_WAITING_LEGACY_SYNC_FAILED]: transaction_types_1.TransactionStatusLegacy.AGUARDANDO_RETIRADA,
    [delivery_types_1.DeliveryFsmState.DELIVERY_DOOR_LEFT_OPEN_LEGACY_SYNC_FAILED]: transaction_types_1.TransactionStatusLegacy.APROVACAO_PENDENTE_BOX_ABERTO,
    [delivery_types_1.DeliveryFsmState.PICKUP_EXPIRED_LEGACY_SYNC_FAILED]: transaction_types_1.TransactionStatusLegacy.EXPIRADA,
    [delivery_types_1.DeliveryFsmState.PICKED_FINISHED_LEGACY_SYNC_FAILED]: transaction_types_1.TransactionStatusLegacy.FINALIZADA,
    [delivery_types_1.DeliveryFsmState.FINISHED_CANCELED_LEGACY_SYNC_FAILED]: transaction_types_1.TransactionStatusLegacy.CANCELADA_APP,
    [delivery_types_1.DeliveryFsmState.FINISHED_COLLECTED_LEGACY_SYNC_FAILED]: transaction_types_1.TransactionStatusLegacy.COLETADA,
    [delivery_types_1.DeliveryFsmState.LEGACY_PICKUP_RENEW_FAILED]: transaction_types_1.TransactionStatusLegacy.AGUARDANDO_RETIRADA,
};
//# sourceMappingURL=translate-status-types.js.map