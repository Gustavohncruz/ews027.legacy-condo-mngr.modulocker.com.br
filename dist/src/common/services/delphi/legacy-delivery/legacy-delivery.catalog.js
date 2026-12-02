"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.legacyDeliveryCatalog = exports.LEGACY_DELIVERY_TIEBREAK = exports.LEGACY_DELIVERY_DEFAULT_ORDER = exports.legacyDeliveryTagIn = exports.legacyDeliveryUnitMatches = exports.LEGACY_DELIVERY_UNIT = exports.LEGACY_DELIVERY_DATES = exports.LEGACY_DELIVERY_STATUS_LABELS = exports.LEGACY_DELIVERY_WINDOW_DAYS = void 0;
const transaction_types_1 = require("../../../../components/ec010.types.modulocker.com.br/ews027/delphi/transaction/types/transaction-types");
const legacy_delivery_state_1 = require("../../../constants/legacy-delivery-state");
const legacy_filter_1 = require("../legacy-filter/legacy-filter");
exports.LEGACY_DELIVERY_WINDOW_DAYS = 120;
const STATUS_KEYS = Object.keys(legacy_delivery_state_1.LEGACY_DELIVERY_STATUS);
const LEGACY_STATES = Object.values(transaction_types_1.TransactionStatusLegacy)
    .filter((value) => typeof value === 'number');
const LEGACY_STATE_LABELS = Object.fromEntries(LEGACY_STATES.map((state) => [
    String(state),
    transaction_types_1.TransactionStatusLegacy[state].replace(/_/g, ' '),
]));
exports.LEGACY_DELIVERY_STATUS_LABELS = Object.fromEntries(STATUS_KEYS.map((key) => [key, legacy_delivery_state_1.LEGACY_DELIVERY_STATUS[key].label]));
exports.LEGACY_DELIVERY_DATES = {
    createdAt: 'L.DHINICIO',
    pickedAt: 'CASE WHEN T.STTRANSACAO IN (2, 5) THEN L.DHFIM END',
    collectedAt: 'CASE WHEN T.STTRANSACAO = 13 THEN L.DHFIM END',
    canceledAt: 'CASE WHEN T.STTRANSACAO IN (9, 12) THEN L.DHFIM WHEN T.STTRANSACAO = 6 THEN T.DHTRANSACAO END',
    lastEventAt: 'T.DHTRANSACAO',
    expiresAt: 'DATEADD(MINUTE, M.CAHTAVALIDITYMIN, T.DHTRANSACAO)',
};
exports.LEGACY_DELIVERY_UNIT = `(
    SELECT STRING_AGG(CONVERT(VARCHAR(MAX), UPPER(TC.DSCOMPLEMENTO) + ' ' + UPPER(C.VLCOMPLEMENTO)), ' ')
           WITHIN GROUP (ORDER BY C.ORDEM)
    FROM MLUSUARIO_MLENDERECO UE WITH(NOLOCK)
        JOIN MLCOMPLEMENTO C WITH(NOLOCK) ON ( C.IDENDERECO = UE.IDENDERECO )
        JOIN MLTIPOCOMPLEMENTO TC WITH(NOLOCK) ON ( TC.IDTIPOCOMPLEMENTO = C.IDTIPOCOMPLEMENTO )
    WHERE UE.IDUSUARIO = T.IDUSUARIODEST AND UE.IDMCM = L.IDMCM
)`;
const legacyDeliveryUnitMatches = (pattern) => `EXISTS (
    SELECT 1
    FROM MLUSUARIO_MLENDERECO UE WITH(NOLOCK)
        JOIN MLCOMPLEMENTO C WITH(NOLOCK) ON ( C.IDENDERECO = UE.IDENDERECO )
        JOIN MLTIPOCOMPLEMENTO TC WITH(NOLOCK) ON ( TC.IDTIPOCOMPLEMENTO = C.IDTIPOCOMPLEMENTO )
    WHERE UE.IDUSUARIO = T.IDUSUARIODEST AND UE.IDMCM = L.IDMCM
      AND UPPER(TC.DSCOMPLEMENTO) + ' ' + UPPER(C.VLCOMPLEMENTO) LIKE ${pattern} ESCAPE '\\'
)`;
exports.legacyDeliveryUnitMatches = legacyDeliveryUnitMatches;
const legacyDeliveryTagIn = (placeholders) => `L.IDBOX IN (SELECT BT.IDBOX FROM MLBOX BT WITH(NOLOCK) WHERE BT.TAG IN (${placeholders.join(', ')}))`;
exports.legacyDeliveryTagIn = legacyDeliveryTagIn;
const uuid = (placeholder) => `TRY_CONVERT(uniqueidentifier, ${placeholder})`;
const DATE_OPERATORS = ['gte', 'lte', 'between'];
exports.LEGACY_DELIVERY_DEFAULT_ORDER = {
    attribute: 'createdAt',
    direction: 'desc',
};
exports.LEGACY_DELIVERY_TIEBREAK = 'T.IDTRANSACAO DESC';
exports.legacyDeliveryCatalog = new legacy_filter_1.LegacyFilterCatalog([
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
        column: 'T.STTRANSACAO', enumValues: STATUS_KEYS, humanize: exports.LEGACY_DELIVERY_STATUS_LABELS,
        expand: Object.fromEntries(STATUS_KEYS.map((key) => [key, [...legacy_delivery_state_1.LEGACY_DELIVERY_STATUS[key].states]])),
    },
    {
        as: 'state', label: 'Estado no legado', type: 'enum', operators: ['eq', 'in'],
        column: 'T.STTRANSACAO', enumValues: LEGACY_STATES, humanize: LEGACY_STATE_LABELS, orderable: true,
    },
    {
        as: 'deliveryMode', label: 'Forma de entrega', type: 'enum', operators: ['eq', 'in'],
        column: 'T.DELIVERYMODE', enumValues: [0, 1], humanize: legacy_delivery_state_1.LEGACY_DELIVERY_MODE_LABELS,
    },
    {
        as: 'carrier', label: 'Entregador (código no legado)', type: 'number', operators: ['eq', 'in'],
        column: 'T.ENTREGADOR',
    },
    {
        as: 'tag', label: 'Box', type: 'number', operators: ['eq', 'in'],
        column: 'B.TAG', predicate: exports.legacyDeliveryTagIn,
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
        column: exports.LEGACY_DELIVERY_UNIT, contains: true,
        predicate: ([pattern]) => (0, exports.legacyDeliveryUnitMatches)(pattern),
    },
    {
        as: 'createdAt', label: 'Entregue em', type: 'date', operators: [...DATE_OPERATORS],
        column: exports.LEGACY_DELIVERY_DATES.createdAt, orderable: true,
    },
    {
        as: 'pickedAt', label: 'Retirada em', type: 'date', operators: [...DATE_OPERATORS],
        column: exports.LEGACY_DELIVERY_DATES.pickedAt, orderable: true,
    },
    {
        as: 'collectedAt', label: 'Coletada em', type: 'date', operators: [...DATE_OPERATORS],
        column: exports.LEGACY_DELIVERY_DATES.collectedAt, orderable: true,
    },
    {
        as: 'canceledAt', label: 'Cancelada em', type: 'date', operators: [...DATE_OPERATORS],
        column: exports.LEGACY_DELIVERY_DATES.canceledAt, orderable: true,
    },
    {
        as: 'lastEventAt', label: 'Último evento em', type: 'date', operators: [...DATE_OPERATORS],
        column: exports.LEGACY_DELIVERY_DATES.lastEventAt, orderable: true,
    },
    {
        as: 'expiresAt', label: 'Prazo de retirada', type: 'date', operators: [...DATE_OPERATORS],
        column: exports.LEGACY_DELIVERY_DATES.expiresAt, orderable: true,
    },
], { defaultLimit: 20, maxLimit: 200 });
//# sourceMappingURL=legacy-delivery.catalog.js.map