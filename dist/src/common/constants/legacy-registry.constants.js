"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LEGACY_WHATSAPP_ALLOWED_INTEGRATORS = exports.LEGACY_BLOCK_WHATSAPP_KEY = exports.LEGACY_OWNER_EMPTY_CNPJ = exports.LEGACY_NEW_MCM_DEFAULTS = exports.LEGACY_NEW_MCM_OPERATIONAL = exports.LEGACY_DELIVERY_SETTING_KEYS = exports.LEGACY_YES_NO_OPTIONS = exports.LEGACY_REGULAR_DELIVERY_MODE_OPTIONS = exports.LEGACY_SIREN_MODE_OPTIONS = exports.LEGACY_DELIVERER_OPTIONS = exports.LEGACY_CONTROLLER_BOX_TAG = void 0;
exports.LEGACY_CONTROLLER_BOX_TAG = 255;
exports.LEGACY_DELIVERER_OPTIONS = {
    '0': 'NORMAIS',
    '1': 'CORREIOS E NORMAIS',
    '2': 'IFOOD E NORMAIS',
    '3': 'CORREIOS, IFOOD E NORMAIS',
};
exports.LEGACY_SIREN_MODE_OPTIONS = {
    '0': 'DESLIGADA',
    '1': 'CONTINUO',
    '16': 'INTERMITENTE',
};
exports.LEGACY_REGULAR_DELIVERY_MODE_OPTIONS = {
    '0': 'NOME',
    '1': 'COMPLEMENTO',
};
exports.LEGACY_YES_NO_OPTIONS = {
    '0': 'NAO',
    '1': 'SIM',
};
exports.LEGACY_DELIVERY_SETTING_KEYS = {
    deliverer: 'ENTREGADOR',
    sirenMode: 'SIRENMODE',
    regularDeliveryMode: 'REGULARDELIVERYMODE',
    viewQrCode: 'VIEW QRCODE',
};
exports.LEGACY_NEW_MCM_OPERATIONAL = {
    [exports.LEGACY_DELIVERY_SETTING_KEYS.deliverer]: '1',
    [exports.LEGACY_DELIVERY_SETTING_KEYS.regularDeliveryMode]: '1',
};
exports.LEGACY_NEW_MCM_DEFAULTS = {
    connId: 'bc:dd:c2:d1:b8:ae',
    ip: '127.0.0.1',
    networkTypeId: 0,
    cahtaValidityMinutes: 1440,
    automaticApprove: 1,
    statusId: 0,
    partnerId: 1,
    modalityId: 1,
    contractTypeId: 1,
    conciergeTypeId: 1,
    blockHandicap: 0,
    broker: 1,
    protobufferId: 0,
};
exports.LEGACY_OWNER_EMPTY_CNPJ = '99999999999999';
exports.LEGACY_BLOCK_WHATSAPP_KEY = 'BLOCK WHATSAPP';
exports.LEGACY_WHATSAPP_ALLOWED_INTEGRATORS = [9, 11];
//# sourceMappingURL=legacy-registry.constants.js.map