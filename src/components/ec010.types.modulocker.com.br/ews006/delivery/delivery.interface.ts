export interface IDeliveryCreate {
    id: string;    
    createdAt: Date;

    deliveryByUnit: boolean;
    description?: string;

    handiOnlyOnAccessible: boolean;
    isHandi: boolean;
    isIfood: boolean;
    isThermal: boolean;

    mode: string;

    residentId?: string;
    unitId?: string;

    size: string;
    tag: number;    

    mlSn?: string;
}

export interface IDeliveryCreated {
    id: string;
    code: string;
    expiresAt: Date;
    passwords: {
        userId: string;
        code: string;
    } [];
}

export enum DeliveryStep {
    CREATED = 'CREATED',
    SERVER_ACK = 'SERVER_ACK',

    DOOR_OPEN_ON_DELIVERY = 'DOOR_OPEN_ON_DELIVERY',
    DOOR_CLOSED_ON_DELIVERY = 'DOOR_CLOSED_ON_DELIVERY',
    DOOR_LEFT_OPEN_ON_DELIVERY = 'DOOR_LEFT_OPEN_ON_DELIVERY',
    DOOR_CLOSED_AFTER_LEFT_OPEN_ON_DELIVERY = 'DOOR_CLOSED_AFTER_LEFT_OPEN_ON_DELIVERY',
    DOOR_RESOLVED_ON_DELIVERY = 'DOOR_RESOLVED_ON_DELIVERY',
    DOOR_ERROR_ON_DELIVERY = 'DOOR_ERROR_ON_DELIVERY',
    WAITING_PICKUP = 'WAITING_PICKUP',

    START_PICK_WITH_QRCODE = 'START_PICK_WITH_QRCODE',
    START_PICK_WITH_PASSWORD = 'START_PICK_WITH_PASSWORD',

    DOOR_OPEN_ON_PICKUP = 'DOOR_OPEN_ON_PICKUP',
    DOOR_CLOSED_ON_PICKUP = 'DOOR_CLOSED_ON_PICKUP',
    DOOR_LEFT_OPEN_ON_PICKUP = 'DOOR_LEFT_OPEN_ON_PICKUP',
    DOOR_CLOSED_AFTER_LEFT_OPEN_ON_PICKUP = 'DOOR_CLOSED_AFTER_LEFT_OPEN_ON_PICKUP',
    DOOR_ERROR_ON_PICKUP = 'DOOR_ERROR_ON_PICKUP',
    FINISHED_PICKUP = 'FINISHED_PICKUP',

    COLLECTED_BY_ADMIN = 'COLLECTED_BY_ADMIN',
    CANCELED_BY_ADMIN = 'CANCELED_BY_ADMIN',
    CANCELED_BY_SERVER = 'CANCELED_BY_SERVER',
    CANCELED_ON_DOOR_SOLVED = 'CANCELED_ON_DOOR_SOLVED',

    RENEWED_BY_ADMIN = 'RENEWED_BY_ADMIN',
    RENEWED_BY_SERVER = 'RENEWED_BY_SERVER',
    APPENDED_BY_ADMIN = 'APPENDED_BY_ADMIN',
    BOX_OPEN_BY_ADMIN = 'BOX_OPEN_BY_ADMIN',
    BOX_CLOSED_BY_ADMIN = 'BOX_CLOSED_BY_ADMIN',
    BOX_LEFT_OPEN_BY_ADMIN = 'BOX_LEFT_OPEN_BY_ADMIN',
    BOX_CLOSED_AFTER_LEFT_OPEN_BY_ADMIN = 'BOX_CLOSED_AFTER_LEFT_OPEN_BY_ADMIN',

    TRY_PICKUP_WITH_QRCODE_EXPIRED = 'TRY_PICKUP_WITH_QRCODE_EXPIRED',
    TRY_PICKUP_WITH_PASSWORD_EXPIRED = 'TRY_PICKUP_WITH_PASSWORD_EXPIRED',

    PICKUP_USERID_MISSING = 'PICKUP_USERID_MISSING',
    PICKUP_PASSWORD_NO_USER_MATCH = 'PICKUP_PASSWORD_NO_USER_MATCH',

    BOX_TAMPERED_WHILE_PARKED = 'BOX_TAMPERED_WHILE_PARKED',
    BOX_RESTORED_WHILE_PARKED = 'BOX_RESTORED_WHILE_PARKED',

    DOOR_CHECKED_AFTER_LEFT_OPEN_OK = 'DOOR_CHECKED_AFTER_LEFT_OPEN_OK',
    DOOR_CHECHED_AFTER_LEFT_OPEN_ERROR = 'DOOR_CHECHED_AFTER_LEFT_OPEN_ERROR',

    DELIVERY_QRCODE_PRESENTED         = 'DELIVERY_QRCODE_PRESENTED',          // legado — não emitir em código novo
    DELIVERY_COLLECT_QRCODE_PRESENTED = 'DELIVERY_COLLECT_QRCODE_PRESENTED',
    DELIVERY_APPEND_QRCODE_PRESENTED  = 'DELIVERY_APPEND_QRCODE_PRESENTED',
    DOOR_OPEN_ON_COLLECT              = 'DOOR_OPEN_ON_COLLECT',
    DOOR_ERROR_ON_COLLECT             = 'DOOR_ERROR_ON_COLLECT',

    /* Admin append (regra 4.5: NÃO modifica transactionState/boxIdx/finished). */
    ADMIN_OPEN_TO_APPEND = 'ADMIN_OPEN_TO_APPEND',
    ADMIN_ERROR_OPEN_TO_APPEND = 'ADMIN_ERROR_OPEN_TO_APPEND',
    ADMIN_CLOSE_AFTER_APPEND = 'ADMIN_CLOSE_AFTER_APPEND',
    ADMIN_DOOR_LEFT_OPEN_AFTER_APPEND = 'ADMIN_DOOR_LEFT_OPEN_AFTER_APPEND',

    /* Admin "Abrir boxes" (fluxo do device ezvault) — apenas informativos:
       NÃO alteram transactionState nem boxState. Args: { tag: number }.
       BULK   = "Abrir todos"  (callback por box em openModuleBulk/waitAllClosed)
       SINGLE = "Escolher box" (openAndWaitWithCallback) */
    BOX_BULK_OPEN_BY_ADMIN           = 'BOX_BULK_OPEN_BY_ADMIN',
    BOX_BULK_OPEN_ERROR_BY_ADMIN     = 'BOX_BULK_OPEN_ERROR_BY_ADMIN',
    BOX_BULK_CLOSED_AFTER_ADMIN      = 'BOX_BULK_CLOSED_AFTER_ADMIN',
    BOX_BULK_LEFT_OPEN_AFTER_ADMIN   = 'BOX_BULK_LEFT_OPEN_AFTER_ADMIN',

    BOX_SINGLE_OPEN_BY_ADMIN         = 'BOX_SINGLE_OPEN_BY_ADMIN',
    BOX_SINGLE_OPEN_ERROR_BY_ADMIN   = 'BOX_SINGLE_OPEN_ERROR_BY_ADMIN',
    BOX_SINGLE_CLOSED_AFTER_ADMIN    = 'BOX_SINGLE_CLOSED_AFTER_ADMIN',
    BOX_SINGLE_LEFT_OPEN_AFTER_ADMIN = 'BOX_SINGLE_LEFT_OPEN_AFTER_ADMIN',

    /* Emitido pelo ews027 (legacy) quando a entrega é gerada no servidor —
       apenas informativo (auditoria). Não dispara catcher nem altera FSM.
       Args: { code: string; passwordCount: number }. */
    DELIVERY_GENERATED_ON_SERVER     = 'DELIVERY_GENERATED_ON_SERVER',

    /* Emitido pela reconciliação do device (drop-reconcile) quando um reset de
       sistema ocorreu com a entrega em andamento e o device recuperou o fluxo —
       apenas informativo (auditoria). Não dispara catcher nem altera FSM.
       Args: { tag: number; source: string; boxState: string; doorState: string; recovered: boolean }. */
    SYSTEM_RESET_ON_DELIVERY_FLOW    = 'SYSTEM_RESET_ON_DELIVERY_FLOW',

    /* Emitidos pelo device após operações administrativas de porta/box com a
       entrega em andamento — apenas informativos (auditoria). Não disparam
       catcher nem alteram FSM. */
    DOOR_LEFT_OPEN_AFTER_OPEN_BY_ADMIN     = 'DOOR_LEFT_OPEN_AFTER_OPEN_BY_ADMIN',       // Args: { tag: number }
    DOOR_RESTORED_AFTER_LEFT_OPEN_BY_ADMIN = 'DOOR_RESTORED_AFTER_LEFT_OPEN_BY_ADMIN',   // Args: { tag: number }
    BOX_NORMALIZED                         = 'BOX_NORMALIZED',                           // Args: { tag: number; slot: number; bridge: number; source: string; userId: string }

    /* Tentativa de retirada iniciada no terminal — apenas informativo (auditoria). */
    TRY_PICKUP_ON_TERMINAL                 = 'TRY_PICKUP_ON_TERMINAL',

    /* Primeira apresentação do QR de retirada com extensão (ezvault
       pickup-extended): o device estendeu o expiresAt offline e segue a
       retirada normal. Leva a FSM de PICKUP_EXPIRED de volta a PICKUP_WAITING.
       Args: { previousExpiresAt: number; newExpiresAt: number;
               extensionMinutes: number; evcode: string; adminId: string }
       (datas em epoch segundos). */
    RETIRADA_COM_EXTENSAO_DE_PRAZO_AUTOMATICA = 'RETIRADA_COM_EXTENSAO_DE_PRAZO_AUTOMATICA',
};
export interface IDeliveryStepCreate {
    id?: string;
    order: number;
    deliveryId: string;
    step: DeliveryStep;
    createdAt?: number;
    updatedAt?: number;
    args?: any;
}

export interface IDeliveryStepCreated {
    id: string;
    order: number;
    deliveryId: string;
    step: DeliveryStep;
    args: any;
}
