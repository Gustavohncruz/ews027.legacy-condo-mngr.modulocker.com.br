import { TransactionStatusLegacy } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/types/transaction-types";
import {
    LEGACY_DELIVERY_MODE_LABELS,
    LEGACY_DELIVERY_STATUS,
    LegacyDeliveryStatusKey,
} from "src/common/constants/legacy-delivery-state";
import { LegacyFilterCatalog } from "../legacy-filter/legacy-filter";

/** A listagem só enxerga as encomendas entregues na porta nos últimos 120 dias. */
export const LEGACY_DELIVERY_WINDOW_DAYS = 120;

/**
 * Os aliases das tabelas do Delphi nas consultas da listagem. As expressões do
 * catálogo abaixo dependem deles:
 *
 * `T` MLTRANSACAO · `L` a última MLLOCACAO da encomenda · `M` MLMCM ·
 * `I` MLINSTALL · `U` MLUSUARIO do destinatário · `B` MLBOX
 */
const STATUS_KEYS = Object.keys(LEGACY_DELIVERY_STATUS) as LegacyDeliveryStatusKey[];

const LEGACY_STATES = Object.values(TransactionStatusLegacy)
    .filter((value): value is number => typeof value === 'number');

const LEGACY_STATE_LABELS = Object.fromEntries(LEGACY_STATES.map((state) => [
    String(state),
    TransactionStatusLegacy[state].replace(/_/g, ' '),
]));

export const LEGACY_DELIVERY_STATUS_LABELS: Record<string, string> = Object.fromEntries(
    STATUS_KEYS.map((key) => [key, LEGACY_DELIVERY_STATUS[key].label]),
);

/**
 * As datas do ciclo da encomenda, pelo que o Delphi grava:
 *
 * - **entrega** é o `DHINICIO` da locação, gravado no mesmo INSERT que cria a
 *   transação — é também o "criada em";
 * - **retirada**, **coleta** e **cancelamento** são o `DHFIM` da locação, que o
 *   Delphi grava nos estados 5, 13, 9 e 12; o cancelamento `6` chega só pelo
 *   tablet, sem `DHFIM`, e fica com o `DHTRANSACAO`;
 * - **último evento** é o `DHTRANSACAO`, que o Delphi regrava a cada evento;
 * - **prazo** é `DHTRANSACAO + CAHTAVALIDITYMIN`, a conta da
 *   `ThreadTransactionExpire` — e por isso reinicia na renovação.
 */
export const LEGACY_DELIVERY_DATES = {
    createdAt: 'L.DHINICIO',
    pickedAt: 'CASE WHEN T.STTRANSACAO IN (2, 5) THEN L.DHFIM END',
    collectedAt: 'CASE WHEN T.STTRANSACAO = 13 THEN L.DHFIM END',
    canceledAt: 'CASE WHEN T.STTRANSACAO IN (9, 12) THEN L.DHFIM WHEN T.STTRANSACAO = 6 THEN T.DHTRANSACAO END',
    lastEventAt: 'T.DHTRANSACAO',
    expiresAt: 'DATEADD(MINUTE, M.CAHTAVALIDITYMIN, T.DHTRANSACAO)',
};

/**
 * A unidade do destinatário naquele modulocker — torre, apartamento —, como o
 * Delphi a guarda: um complemento por linha, pendurado no endereço do morador.
 */
export const LEGACY_DELIVERY_UNIT = `(
    SELECT STRING_AGG(CONVERT(VARCHAR(MAX), UPPER(TC.DSCOMPLEMENTO) + ' ' + UPPER(C.VLCOMPLEMENTO)), ' ')
           WITHIN GROUP (ORDER BY C.ORDEM)
    FROM MLUSUARIO_MLENDERECO UE WITH(NOLOCK)
        JOIN MLCOMPLEMENTO C WITH(NOLOCK) ON ( C.IDENDERECO = UE.IDENDERECO )
        JOIN MLTIPOCOMPLEMENTO TC WITH(NOLOCK) ON ( TC.IDTIPOCOMPLEMENTO = C.IDTIPOCOMPLEMENTO )
    WHERE UE.IDUSUARIO = T.IDUSUARIODEST AND UE.IDMCM = L.IDMCM
)`;

/** As encomendas cujo destinatário tem, naquele modulocker, um complemento que casa com o padrão. */
export const legacyDeliveryUnitMatches = (pattern: string) => `EXISTS (
    SELECT 1
    FROM MLUSUARIO_MLENDERECO UE WITH(NOLOCK)
        JOIN MLCOMPLEMENTO C WITH(NOLOCK) ON ( C.IDENDERECO = UE.IDENDERECO )
        JOIN MLTIPOCOMPLEMENTO TC WITH(NOLOCK) ON ( TC.IDTIPOCOMPLEMENTO = C.IDTIPOCOMPLEMENTO )
    WHERE UE.IDUSUARIO = T.IDUSUARIODEST AND UE.IDMCM = L.IDMCM
      AND UPPER(TC.DSCOMPLEMENTO) + ' ' + UPPER(C.VLCOMPLEMENTO) LIKE ${pattern} ESCAPE '\\'
)`;

/** As encomendas nas portas daquela tag, que saem antes pelo índice de `MLBOX.TAG`. */
export const legacyDeliveryTagIn = (placeholders: string[]) =>
    `L.IDBOX IN (SELECT BT.IDBOX FROM MLBOX BT WITH(NOLOCK) WHERE BT.TAG IN (${placeholders.join(', ')}))`;

const uuid = (placeholder: string) => `TRY_CONVERT(uniqueidentifier, ${placeholder})`;

const DATE_OPERATORS = ['gte', 'lte', 'between'] as const;

/**
 * A ordenação com que a listagem abre: a encomenda mais nova primeiro.
 *
 * Vai no `filters` porque o drawer do efe001 abre na **primeira** ordenação da
 * lista, e sem a direção declarada ele monta `createdAt` crescente na frente.
 */
export const LEGACY_DELIVERY_DEFAULT_ORDER = {
    attribute: 'createdAt',
    direction: 'desc',
} as const;

export const LEGACY_DELIVERY_TIEBREAK = 'T.IDTRANSACAO DESC';

export const legacyDeliveryCatalog = new LegacyFilterCatalog([
    {
        as: 'condoId', label: 'Condomínio', type: 'keyword', operators: ['eq', 'in'],
        column: 'I.UUIDINSTALL', param: uuid,
    },
    {
        as: 'modulockerId', label: 'Modulocker', type: 'keyword', operators: ['eq', 'in'],
        column: 'M.UUIDMCM', param: uuid,
    },
    {
        as: 'mlSN', label: 'Número de série', type: 'keyword', operators: ['eq', 'in'],
        column: 'M.SNMCM',
    },
    {
        as: 'status', label: 'Estado', type: 'enum', operators: ['eq', 'in'],
        column: 'T.STTRANSACAO', enumValues: STATUS_KEYS, humanize: LEGACY_DELIVERY_STATUS_LABELS,
        expand: Object.fromEntries(STATUS_KEYS.map((key) => [key, [...LEGACY_DELIVERY_STATUS[key].states]])),
    },
    {
        as: 'state', label: 'Estado no legado', type: 'enum', operators: ['eq', 'in'],
        column: 'T.STTRANSACAO', enumValues: LEGACY_STATES, humanize: LEGACY_STATE_LABELS, orderable: true,
    },
    {
        as: 'deliveryMode', label: 'Forma de entrega', type: 'enum', operators: ['eq', 'in'],
        column: 'T.DELIVERYMODE', enumValues: [0, 1], humanize: LEGACY_DELIVERY_MODE_LABELS,
    },
    {
        as: 'carrier', label: 'Entregador (código no legado)', type: 'number', operators: ['eq', 'in'],
        column: 'T.ENTREGADOR',
    },
    {
        as: 'tag', label: 'Box', type: 'number', operators: ['eq', 'in'],
        column: 'B.TAG', predicate: legacyDeliveryTagIn,
    },
    {
        as: 'legacyCode', label: 'Código no legado', type: 'number', operators: ['eq', 'in'],
        column: 'T.IDTRANSACAO',
    },
    {
        as: 'recipient', label: 'Destinatário', type: 'text', operators: ['like'],
        column: 'U.NMUSUARIO',
    },
    {
        as: 'phone', label: 'Telefone', type: 'text', operators: ['like'],
        column: 'U.TELEFONE',
    },
    {
        as: 'unit', label: 'Unidade', type: 'text', operators: ['like'],
        column: LEGACY_DELIVERY_UNIT, contains: true,
        predicate: ([pattern]) => legacyDeliveryUnitMatches(pattern),
    },
    {
        as: 'createdAt', label: 'Entregue em', type: 'date', operators: [...DATE_OPERATORS],
        column: LEGACY_DELIVERY_DATES.createdAt, orderable: true,
    },
    {
        as: 'pickedAt', label: 'Retirada em', type: 'date', operators: [...DATE_OPERATORS],
        column: LEGACY_DELIVERY_DATES.pickedAt, orderable: true,
    },
    {
        as: 'collectedAt', label: 'Coletada em', type: 'date', operators: [...DATE_OPERATORS],
        column: LEGACY_DELIVERY_DATES.collectedAt, orderable: true,
    },
    {
        as: 'canceledAt', label: 'Cancelada em', type: 'date', operators: [...DATE_OPERATORS],
        column: LEGACY_DELIVERY_DATES.canceledAt, orderable: true,
    },
    {
        as: 'lastEventAt', label: 'Último evento em', type: 'date', operators: [...DATE_OPERATORS],
        column: LEGACY_DELIVERY_DATES.lastEventAt, orderable: true,
    },
    {
        as: 'expiresAt', label: 'Prazo de retirada', type: 'date', operators: [...DATE_OPERATORS],
        column: LEGACY_DELIVERY_DATES.expiresAt, orderable: true,
    },
], { defaultLimit: 20, maxLimit: 200 });
