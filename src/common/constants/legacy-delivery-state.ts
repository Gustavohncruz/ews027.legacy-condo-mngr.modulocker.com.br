import { DeliveryActions } from "src/components/ec010.types.modulocker.com.br/ews006/delivery/delivery-actions.enum";
import { DeliveryLifeCycle } from "src/components/ec010.types.modulocker.com.br/ews006/delivery/delivery-types";
import {
    FINISHED_TRANSACTION_STATUSES,
    TransactionStatusLegacy,
} from "src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/types/transaction-types";

/**
 * O estado da encomenda na tela, agrupando os `STTRANSACAO` do legado pelo que
 * acontece com a encomenda — está na porta ou não está mais.
 *
 * O agrupamento segue o fonte do Delphi, e não o nome do estado:
 *
 * - `10` (CONCLUIDO PELO APP) é encomenda **na porta**: expira junto com o `0`
 *   (`ThreadTransactionExpire`) e é para ele que o Delphi manda o aviso ao
 *   morador (`SenderPushNotification`, `IN (0,10)`). `15` e `16` são passos
 *   intermediários da pendência, ainda com a encomenda dentro.
 * - `5` (FINALIZADA) é a retirada pelo morador: o PUT do tablet grava o `DHFIM`
 *   e o MCMManut a rotula "Retirada".
 * - `1`, `2`, `3` e `11` não são gravados por nenhum caminho do Delphi; entram
 *   no grupo do nome só para nenhum código ficar sem rótulo.
 *
 * `code` é o `DeliveryLifeCycle` do ews006 — com `EXPIRED`, que ele também
 * emite —, para a mesma encomenda aparecer igual venha de qual base vier.
 */
export const LEGACY_DELIVERY_STATUS = {
    WAITING_PICKUP: {
        code: DeliveryLifeCycle.WAITING_PICKUP,
        label: 'Aguardando retirada',
        states: [0, 1, 10, 11, 14, 15, 16],
        inBox: true,
    },
    PICKED: {
        code: DeliveryLifeCycle.PICKED,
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
        code: DeliveryLifeCycle.CANCELED,
        label: 'Cancelada',
        states: [6, 9, 12],
        inBox: false,
    },
    COLLECTED: {
        code: DeliveryLifeCycle.COLLECTED,
        label: 'Coletada',
        states: [13],
        inBox: false,
    },
    DOOR_OPEN: {
        code: DeliveryLifeCycle.EXCEPTION_DOOR_LEFT_OPEN,
        label: 'Porta aberta na entrega',
        states: [7, 8],
        inBox: true,
    },
} as const;

export type LegacyDeliveryStatusKey = keyof typeof LEGACY_DELIVERY_STATUS;

/** O grupo de cada `STTRANSACAO`. */
export function legacyDeliveryStatusOf(state: number | null): LegacyDeliveryStatusKey | null {

    if (state === null || state === undefined) return null;

    const found = (Object.keys(LEGACY_DELIVERY_STATUS) as LegacyDeliveryStatusKey[])
        .find((key) => (LEGACY_DELIVERY_STATUS[key].states as readonly number[]).includes(Number(state)));

    return found ?? null;
}

/** Estados encerrados para a tela: a encomenda não está mais na porta. */
export const LEGACY_OUT_OF_BOX_STATES: number[] = (Object.values(LEGACY_DELIVERY_STATUS) as Array<{ states: readonly number[]; inBox: boolean }>)
    .filter((status) => !status.inBox)
    .flatMap((status) => [...status.states]);

/** O rótulo do `DELIVERYMODE` (o ews006 grava `deliveryByUnit ? 1 : 0`). */
export const LEGACY_DELIVERY_MODE_LABELS: Record<string, string> = {
    '0': 'Entrega por nome',
    '1': 'Entrega por unidade',
};

/** Estados em que a porta ficou pendente: a única saída é resolver a caixa. */
const DOOR_PENDING: ReadonlySet<number> = new Set<number>([
    TransactionStatusLegacy.AGUARDANDO_RESOLUCAO_PORTA,
    TransactionStatusLegacy.APROVACAO_PENDENTE_BOX_ABERTO,
]);

const OPEN_ACTIONS: DeliveryActions[] = [
    DeliveryActions.CancelDelivery,
    DeliveryActions.Renew,
    DeliveryActions.Collect,
    DeliveryActions.Append,
    DeliveryActions.PickupExtended,
];

/**
 * As ações que a tela oferece para o estado.
 *
 * É dica de interface, e não autorização: **quem recusa continua sendo o
 * serviço** — a renovação tem a lista de estados fechados dela, o cancelamento
 * não reabre encomenda retirada, e a coleta exige a caixa. Esta lista existe
 * para o botão não aparecer quando não há o que fazer.
 */
export function legacyDeliveryActions(state: number | null): DeliveryActions[] {

    if (state === null || state === undefined) return [];

    if (FINISHED_TRANSACTION_STATUSES.has(state)) return [];

    if (DOOR_PENDING.has(state)) return [DeliveryActions.Append];

    return OPEN_ACTIONS;
}
