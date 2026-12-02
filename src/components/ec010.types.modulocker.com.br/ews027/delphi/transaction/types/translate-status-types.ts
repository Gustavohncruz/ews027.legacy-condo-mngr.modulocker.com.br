import { DeliveryFsmState } from "src/components/ec010.types.modulocker.com.br/ews006/delivery/delivery-types";
import { TransactionStatusLegacy } from "./transaction-types";

export const FsmToLegacyMapper: Record<DeliveryFsmState, TransactionStatusLegacy> = {
    
    [DeliveryFsmState.START_FLOW]: TransactionStatusLegacy.AGUARDANDO_RESOLUCAO_PORTA,
    
    // Aguardando Retirada
    [DeliveryFsmState.DELIVERY_FINISHED]: TransactionStatusLegacy.AGUARDANDO_RETIRADA,
    [DeliveryFsmState.DELIVERY_LEGACY_NOTIFY]: TransactionStatusLegacy.AGUARDANDO_RETIRADA,
    [DeliveryFsmState.DELIVERY_NOTIFY_RESIDENT]: TransactionStatusLegacy.AGUARDANDO_RETIRADA,
    [DeliveryFsmState.DELIVERY_NOTIFY_RESIDENT_FAILED]: TransactionStatusLegacy.AGUARDANDO_RETIRADA,
    [DeliveryFsmState.PICKUP_WAITING]: TransactionStatusLegacy.AGUARDANDO_RETIRADA,
    [DeliveryFsmState.PICKUP_TAMPERED]: TransactionStatusLegacy.AGUARDANDO_RETIRADA,
    [DeliveryFsmState.PICKUP_DOOR_ERROR]: TransactionStatusLegacy.AGUARDANDO_RETIRADA,

    // Porta Aberta
    [DeliveryFsmState.DELIVERY_DOOR_LEFT_OPEN]: TransactionStatusLegacy.APROVACAO_PENDENTE_BOX_ABERTO,
    [DeliveryFsmState.DELIVERY_NOTIFY_ADMIN_DOOR]: TransactionStatusLegacy.APROVACAO_PENDENTE_BOX_ABERTO,
    [DeliveryFsmState.DELIVERY_NOTIFY_ADMIN_DOOR_FAILED]: TransactionStatusLegacy.APROVACAO_PENDENTE_BOX_ABERTO,

    // Falha na entrega
    [DeliveryFsmState.DELIVERY_DOOR_ERROR]: TransactionStatusLegacy.AGUARDANDO_RESOLUCAO_PORTA,

    // Expirada
    [DeliveryFsmState.PICKUP_EXPIRED]: TransactionStatusLegacy.EXPIRADA,

    // Finalizadas
    [DeliveryFsmState.PICKED_ON_REOPEN_INTERVAL]: TransactionStatusLegacy.FINALIZADA,
    [DeliveryFsmState.PICKED_FINISHED]: TransactionStatusLegacy.FINALIZADA,

    // Administrativos
    [DeliveryFsmState.FINISHED_CANCELED]: TransactionStatusLegacy.CANCELADA_APP,
    [DeliveryFsmState.FINISHED_COLLECTED]: TransactionStatusLegacy.COLETADA,

    // Pausa de sync com Delphi — frontend pode mostrar "sincronização indisponível",
    // mas o status legado continua refletindo a fase de negócio onde a FSM travou.
    [DeliveryFsmState.DELIVERY_NOTIFY_RESIDENT_LEGACY_SYNC_FAILED]: TransactionStatusLegacy.AGUARDANDO_RETIRADA,
    [DeliveryFsmState.PICKUP_WAITING_LEGACY_SYNC_FAILED]:           TransactionStatusLegacy.AGUARDANDO_RETIRADA,
    [DeliveryFsmState.DELIVERY_DOOR_LEFT_OPEN_LEGACY_SYNC_FAILED]:  TransactionStatusLegacy.APROVACAO_PENDENTE_BOX_ABERTO,
    [DeliveryFsmState.PICKUP_EXPIRED_LEGACY_SYNC_FAILED]:           TransactionStatusLegacy.EXPIRADA,
    [DeliveryFsmState.PICKED_FINISHED_LEGACY_SYNC_FAILED]:          TransactionStatusLegacy.FINALIZADA,
    [DeliveryFsmState.FINISHED_CANCELED_LEGACY_SYNC_FAILED]:        TransactionStatusLegacy.CANCELADA_APP,
    [DeliveryFsmState.FINISHED_COLLECTED_LEGACY_SYNC_FAILED]:       TransactionStatusLegacy.COLETADA,

    // Falha em propagar o expiresAt renovado pelo servidor — estado de
    // sinalização não-bloqueante. Espelha "aguardando retirada" pois é o
    // contexto em que esse sync ocorre.
    [DeliveryFsmState.LEGACY_PICKUP_RENEW_FAILED]:                  TransactionStatusLegacy.AGUARDANDO_RETIRADA,
};
