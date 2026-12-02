
export enum DeliveryMode {
    NORMAL = 'NORMAL',
    CORREIOS = 'CORREIOS',
    THERMAL_BOX = 'THERMAL_BOX',
    IFOOD = 'IFOOD'
};

export enum DeliveryLifeCycle {
    JUST_CREATED = 'JUST_CREATED',
    EXCEPTION_ON_DOOR_OPEN = 'EXCEPTION_ON_DOOR_OPEN',
    EXCEPTION_DOOR_LEFT_OPEN = 'EXCEPTION_DOOR_LEFT_OPEN',
    EXCEPTION_TAMPERED = 'EXCEPTION_TAMPERED',
    /* externaliza para o painel do gestor que o sync com Delphi (ews027 BFF) está
       falhando — independente do fsmState. Permanece até um próximo step natural
       (ex.: COLLECTED_BY_ADMIN, FINISHED_PICKUP) atualizar via STEP_TO_TRANSACTION_STATE. */
    EXCEPTION_LEGACY_SYNC_FAILED = 'EXCEPTION_LEGACY_SYNC_FAILED',
    WAITING_PICKUP = 'WAITING_PICKUP',
    PICKED = 'PICKED',
    COLLECTED = 'COLLECTED',
    CANCELED = 'CANCELED',
    FINISHED = 'FINISHED',
    PURGED = 'PURGED',
};

export enum DeliveryBoxState {
    WAITING_DOOR_OPEN = 'WAITING_DOOR_OPEN',
    WAITING_DOOR_CLOSE = 'WAITING_DOOR_CLOSE',
    DOOR_LEFT_OPEN = 'DOOR_LEFT_OPEN',
    WAITING_DOOR_RESOLUTION = 'WAITING_DOOR_RESOLUTION',
    BOX_TAMPERED = 'BOX_TAMPERED',
    BOX_RELEASED = 'BOX_RELEASED',
};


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
    CANCELED_ON_DOOR_SOLVED = 'CANCELED_ON_DOOR_SOLVED',

    RENEWED_BY_ADMIN = 'RENEWED_BY_ADMIN',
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

    PICKUP_DOOR_SOLVED_BY_ADMIN = 'PICKUP_DOOR_SOLVED_BY_ADMIN',
    PICKUP_DOOR_UNSOLVED_BY_ADMIN = 'PICKUP_DOOR_UNSOLVED_BY_ADMIN',

    DELIVERY_QRCODE_PRESENTED         = 'DELIVERY_QRCODE_PRESENTED',          // legado — não emitir em código novo
    DELIVERY_COLLECT_QRCODE_PRESENTED = 'DELIVERY_COLLECT_QRCODE_PRESENTED',
    DELIVERY_APPEND_QRCODE_PRESENTED  = 'DELIVERY_APPEND_QRCODE_PRESENTED',
    DOOR_OPEN_ON_COLLECT              = 'DOOR_OPEN_ON_COLLECT',
    DOOR_ERROR_ON_COLLECT             = 'DOOR_ERROR_ON_COLLECT',

    /* Admin append (regra 4.5: NÃO modifica transactionState/boxIdx/finished —
       puramente auditoria + boxState). Sequência:
       DELIVERY_APPEND_QRCODE_PRESENTED → ADMIN_OPEN_TO_APPEND → (CLOSE_AFTER | DOOR_LEFT_OPEN_AFTER)
       ou (em falha física) → ADMIN_ERROR_OPEN_TO_APPEND. */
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
};

export enum DeliveryFsmState {
    /* ━━━ START ━━━ */
    START_FLOW                         = 'START_FLOW',                         /* entregador iniciou o procedimento de entrega */

    /* ━━━ DELIVERY (fase de entrega física) ━━━ */
    DELIVERY_FINISHED                  = 'DELIVERY_FINISHED',                  /* entrega física OK (passagem antes do notify) */
    DELIVERY_LEGACY_NOTIFY             = 'DELIVERY_LEGACY_NOTIFY',             /* sync com ews027 (legacy insert) antes de notificar residente */
    DELIVERY_NOTIFY_RESIDENT           = 'DELIVERY_NOTIFY_RESIDENT',           /* notifica residente via WhatsApp */
    DELIVERY_NOTIFY_RESIDENT_FAILED    = 'DELIVERY_NOTIFY_RESIDENT_FAILED',    /* esgotou tentativas de notificar residente */
    DELIVERY_DOOR_LEFT_OPEN            = 'DELIVERY_DOOR_LEFT_OPEN',            /* porta ficou aberta após a entrega */
    DELIVERY_NOTIFY_ADMIN_DOOR         = 'DELIVERY_NOTIFY_ADMIN_DOOR',         /* notifica admin sobre porta aberta */
    DELIVERY_NOTIFY_ADMIN_DOOR_FAILED  = 'DELIVERY_NOTIFY_ADMIN_DOOR_FAILED',  /* esgotou tentativas de notificar admin */
    DELIVERY_DOOR_ERROR                = 'DELIVERY_DOOR_ERROR',                /* erro ao abrir a porta na entrega */

    /* ━━━ PICKUP (fase de espera e retirada física) ━━━ */
    PICKUP_WAITING                     = 'PICKUP_WAITING',                     /* aguardando a retirada pelo residente */
    PICKUP_TAMPERED                    = 'PICKUP_TAMPERED',                    /* porta violada durante a espera */
    PICKUP_DOOR_ERROR                  = 'PICKUP_DOOR_ERROR',                  /* falhou ao abrir a porta para retirada */
    PICKUP_EXPIRED                     = 'PICKUP_EXPIRED',                     /* prazo de retirada expirou */

    /* ━━━ PICKED (pós-retirada) ━━━ */
    PICKED_ON_REOPEN_INTERVAL          = 'PICKED_ON_REOPEN_INTERVAL',          /* retirado, ainda permite reabrir a porta */
    PICKED_FINISHED                    = 'PICKED_FINISHED',                    /* retirado e finalizado */

    /* ━━━ FINISHED (terminais alternativos via admin) ━━━ */
    FINISHED_CANCELED                  = 'FINISHED_CANCELED',                  /* cancelada pelo painel admin */
    FINISHED_COLLECTED                 = 'FINISHED_COLLECTED',                 /* coletado pelo admin */

    /* ━━━ DELPHI SYNC FAILED (irmãos de pause: ews027 BFF retornou erro) ━━━
     * Cada estado oficial com chamada bloqueante ao Delphi tem um irmão FAILED.
     * Timer interno retenta por 20min; após isso, fica aguardando endpoint admin
     * (ADMIN_LEGACY_SYNC_RETRY). Bypass físico (pickup/cancel/collect) preservado. */
    DELIVERY_NOTIFY_RESIDENT_LEGACY_SYNC_FAILED = 'DELIVERY_NOTIFY_RESIDENT_LEGACY_SYNC_FAILED',
    DELIVERY_DOOR_LEFT_OPEN_LEGACY_SYNC_FAILED  = 'DELIVERY_DOOR_LEFT_OPEN_LEGACY_SYNC_FAILED',
    PICKUP_WAITING_LEGACY_SYNC_FAILED           = 'PICKUP_WAITING_LEGACY_SYNC_FAILED',
    PICKUP_EXPIRED_LEGACY_SYNC_FAILED           = 'PICKUP_EXPIRED_LEGACY_SYNC_FAILED',
    PICKED_FINISHED_LEGACY_SYNC_FAILED          = 'PICKED_FINISHED_LEGACY_SYNC_FAILED',
    FINISHED_CANCELED_LEGACY_SYNC_FAILED        = 'FINISHED_CANCELED_LEGACY_SYNC_FAILED',
    FINISHED_COLLECTED_LEGACY_SYNC_FAILED       = 'FINISHED_COLLECTED_LEGACY_SYNC_FAILED',

    /* ━━━ LEGACY PICKUP RENEW SYNC FAILED (sinalizador transparente) ━━━
     * Alcançado quando o syncable renew-expires-transaction esgotar tentativas.
     * É um estado de marcação (delivery.legacyPickupRenewFailed=true) — não
     * bloqueia: aceita todos os sinais que faria sentido qualquer estado
     * não-terminal aceitar e encaminha para o destino natural. NUNCA é
     * alcançado a partir de um estado terminal (PICKED_FINISHED,
     * FINISHED_CANCELED, FINISHED_COLLECTED). */
    LEGACY_PICKUP_RENEW_FAILED                  = 'LEGACY_PICKUP_RENEW_FAILED',
}
