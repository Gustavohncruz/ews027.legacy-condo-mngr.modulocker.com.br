import { DeliveryActions } from "src/components/ec010.types.modulocker.com.br/ews006/delivery/delivery-actions.enum";
import { DeliveryLifeCycle } from "src/components/ec010.types.modulocker.com.br/ews006/delivery/delivery-types";
export declare const LEGACY_DELIVERY_STATUS: {
    readonly WAITING_PICKUP: {
        readonly code: DeliveryLifeCycle.WAITING_PICKUP;
        readonly label: "Aguardando retirada";
        readonly states: readonly [0, 1, 10, 11, 14, 15, 16];
        readonly inBox: true;
    };
    readonly PICKED: {
        readonly code: DeliveryLifeCycle.PICKED;
        readonly label: "Retirada";
        readonly states: readonly [2, 5];
        readonly inBox: false;
    };
    readonly EXPIRED: {
        readonly code: "EXPIRED";
        readonly label: "Vencida";
        readonly states: readonly [3, 4];
        readonly inBox: true;
    };
    readonly CANCELED: {
        readonly code: DeliveryLifeCycle.CANCELED;
        readonly label: "Cancelada";
        readonly states: readonly [6, 9, 12];
        readonly inBox: false;
    };
    readonly COLLECTED: {
        readonly code: DeliveryLifeCycle.COLLECTED;
        readonly label: "Coletada";
        readonly states: readonly [13];
        readonly inBox: false;
    };
    readonly DOOR_OPEN: {
        readonly code: DeliveryLifeCycle.EXCEPTION_DOOR_LEFT_OPEN;
        readonly label: "Porta aberta na entrega";
        readonly states: readonly [7, 8];
        readonly inBox: true;
    };
};
export type LegacyDeliveryStatusKey = keyof typeof LEGACY_DELIVERY_STATUS;
export declare function legacyDeliveryStatusOf(state: number | null): LegacyDeliveryStatusKey | null;
export declare const LEGACY_OUT_OF_BOX_STATES: number[];
export declare const LEGACY_DELIVERY_MODE_LABELS: Record<string, string>;
export declare function legacyDeliveryActions(state: number | null): DeliveryActions[];
