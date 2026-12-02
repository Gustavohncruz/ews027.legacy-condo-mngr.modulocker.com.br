/**
 * As regras do cadastro do MCMManut (`TfrmModulocker`) que a manutenção pela
 * plataforma reproduz. Cada constante cita de onde veio no fonte do Delphi.
 */

/**
 * A porta controladora: o MCMManut grava `TAG = 255` quando o detalhe do
 * template tem `CHANNEL = 255`, e a numeração das demais portas ignora a 255
 * (`uFrmModule.pas:179-184, 267-289`).
 */
export const LEGACY_CONTROLLER_BOX_TAG = 255;

/** Os combos da ficha que gravam em `MLPARAMETROOPERACIONAL` (`uDM.dfm:2556-2620`). */
export const LEGACY_DELIVERER_OPTIONS: Record<string, string> = {
    '0': 'NORMAIS',
    '1': 'CORREIOS E NORMAIS',
    '2': 'IFOOD E NORMAIS',
    '3': 'CORREIOS, IFOOD E NORMAIS',
};

export const LEGACY_SIREN_MODE_OPTIONS: Record<string, string> = {
    '0': 'DESLIGADA',
    '1': 'CONTINUO',
    '16': 'INTERMITENTE',
};

export const LEGACY_REGULAR_DELIVERY_MODE_OPTIONS: Record<string, string> = {
    '0': 'NOME',
    '1': 'COMPLEMENTO',
};

/** O combo SIM/NÃO da ficha (`uDMModulocker.dfm`, `qrylstSimNaoAprov`): aprovação automática e QR Code. */
export const LEGACY_YES_NO_OPTIONS: Record<string, string> = {
    '0': 'NAO',
    '1': 'SIM',
};

/** As chaves que os combos da ficha leem e gravam. */
export const LEGACY_DELIVERY_SETTING_KEYS = {
    deliverer: 'ENTREGADOR',
    sirenMode: 'SIRENMODE',
    regularDeliveryMode: 'REGULARDELIVERYMODE',
    viewQrCode: 'VIEW QRCODE',
} as const;

/**
 * Os parâmetros operacionais do MCM novo: o form cria só os dos combos de
 * entrega (`uDMModulocker.pas:583-591`).
 */
export const LEGACY_NEW_MCM_OPERATIONAL: Record<string, string> = {
    [LEGACY_DELIVERY_SETTING_KEYS.deliverer]: '1',
    [LEGACY_DELIVERY_SETTING_KEYS.regularDeliveryMode]: '1',
};

/** Os padrões do MCM novo (`uDMModulocker.pas:557-598`). */
export const LEGACY_NEW_MCM_DEFAULTS = {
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
} as const;

/** O CNPJ que o owner recebe quando fica vazio (`uDMModulocker.pas:519-530`). */
export const LEGACY_OWNER_EMPTY_CNPJ = '99999999999999';

/**
 * O Salvar liga o `BLOCK WHATSAPP` do modulocker quando o condomínio tem
 * integrador, menos estes (`ufrmModulocker.pas:774-784`).
 */
export const LEGACY_BLOCK_WHATSAPP_KEY = 'BLOCK WHATSAPP';
export const LEGACY_WHATSAPP_ALLOWED_INTEGRATORS = [9, 11];
