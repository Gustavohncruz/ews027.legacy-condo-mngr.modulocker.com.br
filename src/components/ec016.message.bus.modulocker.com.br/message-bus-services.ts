import { BusCheckoutService } from './payment/checkout/checkout.service';
export class MessageBusServicesName {
    static readonly ML_LEGACY_STATUS = 'ml-legacy-status';
    static readonly ML_LEGACY_DEVICES = 'ml-legacy-devices';
    /** devolve a página com o total junto; substitui o ML_LEGACY_DEVICES */
    static readonly ML_LEGACY_DEVICES_PAGE = 'ml-legacy-devices-page';
    static readonly ML_LEGACY_DETAILS = 'ml-legacy-details';
    static readonly ML_LEGACY_DEVICE_BY_ID = 'ml-legacy-device-by-id';
    static readonly ML_LEGACY_UPDATE_APK = 'ml-legacy-update-apk';
    static readonly ML_LEGACY_SET_INSTALLATION = 'ml-legacy-set-installation';

    // Ews003
    static readonly wppMessageText = 'bus-wpp-message-text';
    static readonly wppCondoAdminInvite = 'buss-wpp-condo-admin-invite';
    static readonly wppSSReservation = 'bus-wpp-ss-reservation';
    static readonly wppSSOpenDoor = 'bus-wpp-ss-door-open';
    static readonly wppSSCollected = 'bus-wpp-ss-collected';
    static readonly wppPswRecovery = 'bus-wpp-psw-recovery';
    static readonly wppDeliveryAvailable = 'bus-wpp-delivery-available';
    static readonly wppDeliveryCanceled = 'bus-wpp-delivery-canceled';
    static readonly wppDeliveryCollected = 'bus-wpp-delivery-collected';
    static readonly wppAdminDeliveryCollected = 'bus-wpp-admin-delivery-collected';
    static readonly wppAdminDeliveryCanceled = 'bus-wpp-admin-delivery-canceled';
    static readonly wppDevTechnicianQrcode = 'bus-wpp-dev-technician-qrcode';
    static readonly wppDeliveryPickupExtended = 'bus-wpp-delivery-pickup-extended';
    static readonly wppMessageStatusBatch = 'bus-wpp-message-status-batch';
    static readonly wppMessageDetailBatch = 'bus-wpp-message-detail-batch';
    static readonly vsManagerInvite = 'bus-wpp-vs-manager-invite';

    // Ews003 - Registro de destinatário (enroll-resident)
    static readonly ews003_enrollResident = 'bus-ews003-enroll-resident';

    // Ews003 - Link da sessão de cadastro de destinatário criada pelo operador
    static readonly ews003_enrollSessionLink = 'bus-ews003-enroll-session-link';
    static readonly ews003_residentTermsAccept = 'bus-ews003-resident-terms-accept';

    // Ews003 - Notificação do sininho do console web, para quem não publica pelo uhura
    static readonly ews003_platformNotificationRequest = 'bus-ews003-platform-notification-request';

    // Ews003 - Token de abertura de box vazio pelo painel, enviado ao gestor
    static readonly ews003_panelDoorOpenToken = 'bus-ews003-panel-door-open-token';

    // Ews003 - Token da janela de abertura de boxes pelo terminal (open-box), enviado ao gestor
    static readonly ews003_terminalDoorOpenToken = 'bus-ews003-terminal-door-open-token';

    // Ews003 - FCM helpers (1 pattern por tipo de notificação)
    static readonly fcmNewCredential     = 'bus-fcm-new-credential';
    static readonly fcmPostOffice        = 'bus-fcm-post-office';
    static readonly fcmUnlockApp         = 'bus-fcm-unlock-app';
    static readonly fcmNotificationAlert = 'bus-fcm-notification-alert';
    static readonly fcmAdmAuthorization  = 'bus-fcm-adm-authorization';
    /** O sindico cancelou a encomenda: o app tira a credencial e avisa o morador. */
    static readonly fcmCancelDelivery    = 'bus-fcm-cancel-delivery';
    static readonly fcmAck               = 'bus-fcm-ack';
    static readonly fcmStatusBatch       = 'bus-fcm-message-status-batch';
    static readonly fcmDetailBatch       = 'bus-fcm-message-detail-batch';

    // Ews007 ----------------------------------------------------------
    // Device Secret
    static readonly deviceSecretCreate = 'bus-device-secret-create';
    static readonly deviceSecretSync = 'bus-device-secret-sync';

    // Ez Vault
    static readonly ezVaultCreateOpenBoxesTicket = 'bus-ez-vault-create-open-boxes-ticket';
    static readonly ezVaultCreateMaintenanceTicket = 'bus-ez-vault-create-maintenance-ticket';
    static readonly ezVaultCreateAdminEmergencyOpenTicket = 'bus-ez-vault-create-admin-emergency-open-ticket';
    static readonly ezVaultCreateAdminOpenBoxTicket = 'bus-ez-vault-create-admin-open-box-ticket';
    static readonly ezVaultCreateAdminCollectTicket = 'bus-ez-vault-create-admin-collect-ticket';
    static readonly ezVaultCreateAdminAppendTicket = 'bus-ez-vault-create-admin-append-ticket';
    static readonly ezVaultCreateAdminBoxResolveTicket = 'bus-ez-vault-create-admin-box-resolve-ticket';
    static readonly ezVaultCreateCollectTicket = 'bus-ez-vault-create-collect-ticket';
    static readonly ezVaultCreateCorreiosProfileTicket = 'bus-ez-vault-create-correios-profile-ticket';
    static readonly ezVaultCreateAdminCorreiosTicket = 'bus-ez-vault-create-admin-correios-ticket';
    static readonly ezVaultCreateAlarmCommandTicket = 'bus-ez-vault-create-alarm-command-ticket';
    static readonly ezVaultCreatePickupExtendedTicket = 'bus-ez-vault-create-pickup-extended-ticket';
    static readonly ezVaultCreateLegacyPickupExtendedTicket = 'bus-ez-vault-create-legacy-pickup-extended-ticket';

    // Cheaper Credential
    static readonly cheaperGenerate = 'bus-cheaper-generate';

    // Ews007 ----------------------------------------------------------

    // Ews008
    static readonly ews008_mlGroupCreate = 'bus-ml-group-create';
    /**
     * *Find-or-create* do `MlGroup` — devolve o grupo existente **sem tocar nos
     * devices dele**, e só grava quando não existe.
     *
     * Irmão de {@link ews008_mlGroupCreate}, e não substituto: o `create` grava
     * sempre, e gravar um grupo que já tem armários reenfileira
     * `SettingsSyncService` para cada um — que escreve as settings no
     * equipamento pelo IoT caller. É o que a importação de legado não pode
     * fazer (`FLUXO-IMPORTACAO.md` §1.4, R2/R4), e por isso ela usa este.
     */
    static readonly ews008_mlGroupEnsure = 'bus-ml-group-ensure';

    static readonly ews008_deviceReadModules = 'bus-device-read-modules';
    static readonly ews008_deviceWriteModules = 'bus-device-write-modules';
    static readonly ews008_deviceFindBySerial = 'bus-device-find-by-serial';
    /** quem e' o device dono de um `modulocker-auth` (device.apiToken) */
    static readonly ews008_deviceGetByAuth = 'bus-device-get-by-auth';
    static readonly ews008_deviceActivate = 'bus-device-activate';
    static readonly ews008_deviceActivationSecretGet = 'bus-device-activation-secret-get';
    static readonly ews008_deviceSettingsFindByCode = 'bus-device-settings-find-by-code';
    static readonly ews008_deviceSettingsSetUsed = 'bus-device-settings-set-used';
    static readonly ews008_deviceSettingsUpdate = 'bus-device-settings-update';
    static readonly ews008_resolveEnrollToken = 'bus-device-resolve-enroll-token';

    static readonly ews008_eventsCreate = 'bus-device-events-create';

    // Ews023 (app-update): etapa da trilha de atualizacao remota reportada por um
    // device. Consumido por ews023; enviado por ews033 (evo, via MQTT) e por
    // ews005 (parque legado Delphi, via rabbit).
    static readonly ews023_otaStep = 'bus-ews023-ota-step';
    static readonly ews023_targetVersion = 'bus-ews023-target-version';

    static readonly ews008_deviceKeepalive = 'bus-device-keepalive';
    static readonly ews008_deviceSimList = 'bus-device-sim-list';
    static readonly ews008_deviceSimEnrich = 'bus-device-sim-enrich';
    static readonly ews008_boxesAvailableCacheGet = 'bus-boxes-available-cache-get';
    static readonly ews008_boxesAvailableGetBayCondo = 'bus-boxes-available-cache-get-by-condo';

    /**
     * As caixas livres de um condominio, caixa a caixa.
     *
     * Diferente do cache acima, que devolve **contagem por tamanho** vinda do
     * keepalive do equipamento: a tela do gestor precisa de cada caixa, com o
     * numero e o tamanho, e isso o aparelho nao reporta.
     *
     * O ews008 compoe: ele tem o inventario (`idx`, `tag`, `size`) e pergunta ao
     * ews006 quais caixas estao ocupadas. Livre e caixa sem entrega aberta, o
     * mesmo criterio do legado.
     */
    static readonly ews008_appBffEmptyBoxes = 'bus-app-bff-devices-empty-boxes';

    /**
     * Quais caixas destes equipamentos estao ocupadas.
     *
     * Quem sabe e o ews006, dono da entrega. Responde por `tag`, que e o numero
     * da caixa no equipamento — a chave que o ews008 tambem usa.
     */
    static readonly ews006_appBffOccupiedBoxes = 'bus-app-bff-transaction-occupied-boxes';

    /* Ews018 - Self Storage */
    // User
    static readonly ssUserCheck = 'ss-user-check';
    static readonly ssUserSet = 'ss-user-set';
    static readonly ssUserRentedBoxes = 'ss-user-rented-boxes';
    static readonly ssUserPasswordRecovery = 'ss-user-password-recovery';

    static readonly ssManagersByOwner = 'ss-managers-by-owner';
    
    // Transaction
    static readonly ssTransaction = 'ss-transaction';
    static readonly ssTransactionStep = 'ss-transaction-steps';
    static readonly ssTransactionNewPeriod = 'ss-transaction-new-period';
    static readonly ssTransactionExtraTax = 'ss-transaction-extra-tax';

    static readonly ssTransactionPurge = 'ss-transaction-purge';
    static readonly ssTransactionStatus = 'ss-transaction-status';
    
    // Payment
    static readonly createCheckout = 'ss-checkout-create';
    static readonly synchStoneCheckout = 'ss-checkout-stone-synch';
    static readonly ownerPaymentSettingsCheck = 'ss-owner-payment-settings-check';

    // Operation
    static readonly ssGetOperation = 'ss-get-operation';

    // Modulocker 
    static readonly ssSetElginUse = 'ss-set-elgin-use';
    /* Ews018 - Self Storage */

    // User Condo Admin
    static readonly condoAdminCreate = 'condo-admin-create';
    static readonly condoAdminFind = 'condo-admin-find';
    static readonly condoAdminInactivate = 'condo-admin-inactivate';
    static readonly condoAdminReactivate = 'condo-admin-reactivate';

    // User - gestores (perfil Backoffice ou Devops) que autorizam abertura de box pelo painel
    static readonly ews002_managersForOpenOperations = 'bus-ews002-managers-for-open-operations';

    // Modulocker Payment Result
    static readonly atrioCallerPaymentResult = 'atrio-caller-payment-result';
    static readonly atrioUpdateApk = 'atrio-update-apk';

    /**
     * Linha do terminal embarcado do self-storage (action Shell do Atrio),
     * sincrona: o ews005 espera a resposta do device e devolve a saida.
     */
    static readonly atrioExecShell = 'atrio-exec-shell';
    /** Consulta SQL no banco local do self-storage (action ExecSql do Atrio), sincrona. */
    static readonly atrioExecSql = 'atrio-exec-sql';

    // Meta WebWhatsapp API
    static readonly metaInstances = 'meta-web-whatsapp-instances';
    static readonly metaSendText = 'meta-web-whatsapp-send-text';

    // Legacy Condomonios - ews027
    static readonly modulockerInfo = 'modulocker-info-list';
    static readonly modulockerSize = 'modulocker-info-size';    
    static readonly modulockerUpdate = 'modulocker-info-update';
    static readonly modulockerAddressByCondo = 'modulocker-address-by-condo';
    static readonly ews027_modulockerCreate = 'bus-modulocker-create';
    static readonly ews027_modulockerDelete = 'bus-modulocker-delete';
    static readonly ews027_modulockerUpdate = 'bus-modulocker-update';
    static readonly ews027_modulockerImport = 'bus-modulocker-import';
    static readonly ews027_modulockerKeepAlive = 'bus-modulocker-keep-alive';
    static readonly ews027_complementDefaultModulockerInsert = 'bus-complement-default-insert';
    static readonly ews027_complementDefaultModulockerDelete = 'bus-complement-default-delete';
    static readonly ews027_moduleInsert = 'bus-module-insert';
    static readonly ews027_moduleDelete = 'bus-module-delete';

    static readonly ews027_userInsert = 'bus-delphi-user-insert';
    static readonly ews027_userUpdate = 'bus-delphi-user-update';
    static readonly ews027_userImport = 'bus-delphi-user-import';

    static readonly ews027_integratorUserInsert = 'bus-delphi-integrator-user-insert';
    static readonly ews027_integratorUserUpdate = 'bus-delphi-integrator-user-update';
    static readonly ews027_integratorUserQTD = 'bus-delphi-integrator-user-qtd';
    static readonly ews027_integratorUserSearch = 'bus-delphi-integrator-user-search';
    static readonly ews027_integratorUserDelete = 'bus-delphi-integrator-user-delete';
    static readonly ews027_integratorMCMSearch = 'bus-delphi-integrator-mcm-search';
    static readonly ews027_integratorAddUserToMCM = 'bus-delphi-integrator-add-user-to-mcm';
    static readonly ews027_integratorUpdateUserToMCM = 'bus-delphi-integrator-update-user-to-mcm';    
    static readonly ews027_integratorUserMCMSearch = 'bus-delphi-integrator-user-mcm-search';
    static readonly ews027_integratorUserToMcmDelete = 'bus-delphi-integrator-delete-user-to-mcm';
    static readonly ews027_integratorTransactionQTD = 'bus-delphi-integrator-search-qtd-transaction';
    static readonly ews027_integratorTransaction = 'bus-delphi-integrator-search-transaction';
    static readonly ews027_integratorTransactionRenew = 'bus-delphi-integrator-transaction-renew';
    static readonly ews027_integratorGetStatus = 'bus-delphi-integrator-status-renew';
    static readonly ews027_integratorPendingTransaction = 'bus-delphi-integrator-pending-transaction';
    static readonly ews027_integratorTransactionDelete = 'bus-delphi-integrator-delete-transaction';
    static readonly ews027_integratorUpdate = 'bus-delphi-integrator-update';
    static readonly ews027_integratorDelete = 'bus-delphi-integrator-delete';
    
    

    /**
     * O `MLUSUARIO.IDUSUARIO` do telefone, criando a linha quando ainda nao ha.
     *
     * E a identidade do morador no contrato do app: o numero que o app carrega
     * e o do legado, nas duas plataformas. Quem pergunta e o ews034, no cadastro
     * que nasce nele.
     */
    static readonly ews027_userEnsureByPhone = 'bus-delphi-user-ensure-by-phone';

    /**
     * O morador que ja existe entrando num modulocker novo.
     *
     * E o `AddUserToMCM` do Delphi: acha o grupo daquele modulocker, cria ou
     * reativa o vinculo, e deixa o endereco e os complementos prontos para o
     * `PUT clientUserApp` preencher. Nao manda SMS — o morador ja esta logado.
     */
    static readonly ews027_userAddToMcm = 'bus-delphi-user-add-to-mcm';

    // Ews027 - Enrollment publico (Fase 3/5)
    static readonly ews027_userEnroll = 'bus-delphi-user-enroll';
    static readonly ews027_userEnrollUpdate = 'bus-delphi-user-enroll-update';
    static readonly ews027_userEnrollFindByPhone = 'bus-delphi-user-enroll-find-by-phone';
    static readonly ews027_userEnrollKinds = 'bus-delphi-user-enroll-kinds';
    
    static readonly condoLegacyInfo = 'condo-info-list';
    static readonly condoLegacySize = 'condo-info-size';
    static readonly condoLegacyUpdate = 'condo-info-update';    

    static readonly ews027_condoCreate = 'bus-condo-create';
    static readonly ews027_condoDelete = 'bus-condo-delete';
    static readonly ews027_condoUpdate = 'bus-condo-update';
    static readonly ews027_condoImport = 'bus-condo-import';

    static readonly ews027_transactionInsert = 'bus-delphi-transaction-insert';
    static readonly ews027_transactionUpdate = 'bus-delphi-transaction-update';
    static readonly ews027_transactionIsFinished = 'bus-delphi-transaction-is-finished';


    static readonly ews027_notifMcmInsert = 'bus-delphi-notifMcm-insert';    

    // DraftSettings
    static readonly updateOnLegay = 'update-ml-draftsettings';
    static readonly readFromLegacy = 'read-ml-draftsettings';

    static readonly createVolstationOwnerAccount = 'vsowner-account-create';
    static readonly findVolstationOwnerAccount = 'vsowner-account-find';
    static readonly updateVolstationOwnerAccount = 'vsowner-account-update';

    // Ews005 
    static readonly useElginPaymentCheck = 'use-elgin-payment-check';

    // Ews026
    static readonly ews026LegacyCacheSetConnStatus = 'bus-ews026-legacy-cache-set-conn-status';

    // Ews033
    static readonly ews033MqttClientCreateUser = 'bus-mqtt-client-create-user';
    
    static readonly ews033_writeDeviceSettings = 'bus-iot-caller-write-device-settings';

    static readonly ews033_updateBoxesAttribute = 'bus-ews033-iot-caller-update-boxes';
    
    static readonly ews033_writeUnits = 'bus-iot-caller-write-units';
    static readonly ews033_updateUnits = 'bus-iot-caller-update-units';
    static readonly ews033_condoFullResync = 'bus-iot-caller-condo-full-resync';
    static readonly ews033_readLocalSettings = 'bus-iot-caller-read-local-settings';

    static readonly ews033_deviceOutboxPublish = 'bus-device-outbox-publish';
    static readonly ews033_deviceOutboxDiscardPending = 'bus-device-outbox-discard-pending';

    static readonly ews033_readSystemStatus = 'bus-iot-caller-read-system-status';
    static readonly ews033_deviceConnectivityBatch = 'bus-ews033-device-connectivity-batch';

    // Ews038
    static readonly ews038_parkStats = 'bus-ews038-park-stats';

    static readonly ews033_deliveryCancel = 'bus-ews033-delivery-cancel';
    static readonly ews033_deliveryRenew = 'bus-ews033-delivery-renew';
    static readonly ews033_doorLeftOpenedResolve = 'bus-ews033-door-leftopened-resolve';
    static readonly ews033_notifyOta = 'bus-ews033-notify-ota';
    static readonly ews033_firmwareUpdateNotify = 'bus-ews033-firmware-update-notify';
    static readonly ews033_writeActiveHash = 'bus-ews033-write-active-hash';

    // Ews034
    static readonly ews034_condoGet = 'bus-ews034-condo-get';
    static readonly ews034_condoAutoRenewList = 'bus-ews034-condo-auto-renew-list';
    static readonly ews034_unitGet = 'bus-ews034-unit-get';

    static readonly ews034_residentCreate = 'bus-ews034-resident-create';
    static readonly ews034_residentUpdate = 'bus-ews034-resident-update';
    static readonly ews034_residentGet = 'bus-ews034-resident-get';
    static readonly ews034_residentAccountByPhone = 'bus-ews034-resident-account-by-phone';
    static readonly ews034_modulockerUpsert = 'bus-ews034-modulocker-upsert';
    static readonly ews034_modulockerInstalled = 'bus-ews034-modulocker-installed';
    static readonly ews034_appLogin = 'bus-ews034-app-login';
    static readonly ews034_appUserSave = 'bus-ews034-app-user-save';
    static readonly ews034_appComplementStandard = 'bus-ews034-app-complement-standard';
    static readonly ews034_appUserRead = 'bus-ews034-app-user-read';

    /**
     * O morador que ja existe entrando num condominio novo.
     *
     * Nao e cadastro: a conta, o nome e a chave de dados ja existem. O que
     * nasce e o vinculo com aquele condominio e os complementos vazios da tela
     * — o `PUT clientUserApp` seguinte preenche os valores.
     */
    static readonly ews034_appUserAddToCondo = 'bus-ews034-app-user-add-to-condo';

    /** A troca do telefone do morador que ja existe. Ver a nota na interface. */
    static readonly ews034_appUserPhoneChange = 'bus-ews034-app-user-phone-change';
    static readonly ews034_appEnsureGuid = 'bus-ews034-app-ensure-guid';
    /** O `UpdateGUID` do Delphi: a chave troca, e a do aparelho antigo deixa de entrar. */
    static readonly ews034_appRenewGuid = 'bus-ews034-app-renew-guid';
    static readonly ews034_appActivationStart = 'bus-ews034-app-activation-start';
    /** Reenvia o codigo para quem ja tem cadastro. Ver o par no ews027. */
    static readonly ews034_appActivationResend = 'bus-ews034-app-activation-resend';
    static readonly ews034_appActivationCheck = 'bus-ews034-app-activation-check';
    static readonly ews034_modulockerEnrollTicket = 'bus-ews034-modulocker-enroll-ticket';
    static readonly ews034_modulockerFromEnrollTicket = 'bus-ews034-modulocker-from-enroll-ticket';
    static readonly ews034_chatSessionCreate = 'bus-ews034-chat-session-create';
    static readonly ews034_agentCondos = 'bus-ews034-agent-condos';

    // Ews036 - Payment Gateway
    static readonly gatewayCreateCheckout = 'gateway-create-checkout';
    static readonly gatewayTEFSettingsWrite = 'gateway-tef-settings-write';

    // Ews006 - Delivery
    static readonly deliveryCreate = 'delivery-create-transaction';
    static readonly deliveryStep = 'delivery-add-step';

    // Migracao de Plataforma (parque legado -> evo) — contratos declarados na M01;
    // consumo/handlers nascem nas tasks M04+ do plano de migracao.
    static readonly ews005_platformMigrationDispatch = 'bus-ews005-platform-migration-dispatch';
    static readonly ews008_deviceBrokerCredentialsGet = 'bus-device-broker-credentials-get';
    static readonly ews008_legacyHardwareInventoryWrite = 'bus-device-legacy-hardware-inventory-write';
    static readonly ews023_platformMigrationStep = 'bus-ews023-platform-migration-step';
    static readonly ews023_platformMigrationProvisionResult = 'bus-ews023-platform-migration-provision-result';
    // FASE 2 — contrato declarado, sem consumo na Fase 1 (D10: resposta agregada por lote)
    static readonly ews006_legacyDeliveryImport = 'bus-ews006-legacy-delivery-import';

    // Importacao de Condominios do Legado Delphi (PROPOSTA-IMPORTACAO-LEGADO §6);
    // contratos declarados no T0, handlers nascem em T1/T5/T7/T13/T15.
    // Nao confundir com a Migracao de Plataforma acima: outro programa, outro payload.

    // ews027 -> expoe leitura do legado (§6.1)
    static readonly ews027_legacyImportCondoList = 'bus-legacy-import-condo-list';
    static readonly ews027_legacyImportCondoSnapshot = 'bus-legacy-import-condo-snapshot';
    static readonly ews027_legacyImportDeliveries = 'bus-legacy-import-deliveries';
    static readonly ews027_legacyImportSetAppOnly = 'bus-legacy-import-set-app-only';

    // ews005 -> expoe os draft-settings gravados (§6.2)
    static readonly ews005_draftSettingsReadBySerials = 'bus-draft-settings-read-by-serials';

    /**
     * Esvaziar uma caixa do equipamento legado: o comando 7 do app antigo.
     *
     * E' o que o Delphi dispara no cancelamento de entrega pelo sindico, antes
     * de abortar a transacao no banco. O ews027 chama por serial; quem fala com
     * o device e' o ews005, que ja resolve proxy, broker e auditoria.
     */
    static readonly ews005_legacyPurgeBox = 'bus-ews005-legacy-purge-box';

    /**
     * O ultimo status de cada equipamento legado, lido do cache do ews005 sem
     * ir ao device. O ews027 usa na ocupacao das portas dos KPIs.
     */
    static readonly ews005_legacyStatusCached = 'bus-ews005-legacy-status-cached';

    /**
     * Resolver a porta aberta do equipamento legado: a **action 3** do app
     * antigo, e nao um comando.
     *
     * E o que o Delphi dispara no `pendingTransaction` quando alguem decide
     * concluir ou cancelar uma entrega cuja porta ficou aberta.
     */
    static readonly ews005_legacyDoorResolve = 'bus-ews005-legacy-door-resolve';

    // ews008, ews033 e ews006 -> recebem importacao (§6.3)
    static readonly ews008_deviceImportLegacy = 'bus-device-import-legacy';
    static readonly ews033_localSettingsImportLegacy = 'bus-local-settings-import-legacy';
    static readonly ews006_deliveryImportLegacy = 'bus-delivery-import-legacy';

    // MLSW (Modulocker Guarda-Volumes SW) — CONTRATO_MLSW §2 e §3.
    // Somente o ews033 toca no broker: o device fala com o ews033, que encaminha
    // ao ews008 por estes patterns, e o ews008 pede procedure ao ews033 pelos
    // patterns do mlsw-iot-caller.

    // device -> ews033 -> ews008 (remote-procedures, §3)
    static readonly ews008_mlswEventsWrite = 'bus-mlsw-events-write';
    static readonly ews008_mlswRentsWrite = 'bus-mlsw-rents-write';
    static readonly ews008_mlswModulesRead = 'bus-mlsw-modules-read';
    static readonly ews008_mlswModulesReport = 'bus-mlsw-modules-report';
    static readonly ews008_mlswKeepaliveWrite = 'bus-mlsw-keepalive-write';
    static readonly ews008_mlswRentFind = 'bus-mlsw-rent-find';

    // ews008 -> ews033 (leitura de cache; o frame nao e' trace e nao vai ao
    // ews008 na chegada — o ews033 recebe do broker e guarda no Redis)
    static readonly ews033_mlswArgusFrameRead = 'bus-mlsw-argus-frame-read';

    // ews008 -> ews033 -> device (device-procedures, §2)
    static readonly ews033_mlswStatusRead = 'bus-mlsw-iot-caller-status-read';
    static readonly ews033_mlswResetApp = 'bus-mlsw-iot-caller-reset-app';
    static readonly ews033_mlswResetAndroid = 'bus-mlsw-iot-caller-reset-android';
    static readonly ews033_mlswSettingsRead = 'bus-mlsw-iot-caller-settings-read';
    static readonly ews033_mlswSettingsWrite = 'bus-mlsw-iot-caller-settings-write';
    static readonly ews033_mlswShellExec = 'bus-mlsw-iot-caller-shell-exec';
    static readonly ews033_mlswSqlExec = 'bus-mlsw-iot-caller-sql-exec';
    static readonly ews033_mlswArgusControl = 'bus-mlsw-iot-caller-argus-control';
    static readonly ews033_mlswArgusInput = 'bus-mlsw-iot-caller-argus-input';
    static readonly ews033_mlswModulesWrite = 'bus-mlsw-iot-caller-modules-write';
    static readonly ews033_mlswPresenceRead = 'bus-mlsw-presence-read';

    // ews023 -> ews033 -> device: ordem de atualizacao remota do app do
    // guarda-volumes. Sai do executor de campanha, e nao do ews008 como os
    // demais device-procedures do MLSW.
    static readonly ews033_mlswOtaUpdate = 'bus-mlsw-iot-caller-ota-update';

    /**
     * Leituras que o ews044 (BFF do app mobile) faz para servir o contrato do
     * Delphi `WebServiceRestModulockerApp`.
     *
     * Sao canais **dedicados**, e nao reaproveitamento dos comandos existentes:
     * a resposta precisa carregar exatamente os campos que o app le, incluindo
     * os que nenhum outro consumidor usa, e o formato nao pode mudar sem quebrar
     * tela. Mudar um comando compartilhado para atender o app arrastaria todo
     * mundo junto.
     *
     * Cada serviço responde com **os identificadores dele** — uuid no lado novo,
     * inteiro no legado. Quem traduz para o inteiro que o app espera e o ews044,
     * pela projecao de roteamento.
     */
    static readonly ews027_appBffUserRead = 'bus-app-bff-delphi-user-read';
    static readonly ews027_appBffRecipientSearch = 'bus-app-bff-delphi-recipient-search';
    static readonly ews027_appBffDeliveryRead = 'bus-app-bff-delphi-delivery-read';
    static readonly ews027_appBffAlertRead = 'bus-app-bff-delphi-alert-read';

    /**
     * O alerta lido e a versao do app, no legado.
     *
     * `NotificationRead` e o ack que o app manda ao receber o push, e nao a
     * leitura da lista: um marca `DTNOTIF` na notificacao que chegou, o outro e
     * o `AlertRead` acima, que consome a caixa inteira.
     *
     * `AppVersionRead` le a versao publicada em `MLPARAME`, que e configuracao
     * global e nao tem dimensao de condominio; `UserVersionSave` grava a versao
     * que **aquele aparelho** esta rodando, e e ela que decide a compatibilidade
     * do status de transacao.
     */
    static readonly ews027_appBffNotificationRead = 'bus-app-bff-delphi-notification-read';
    static readonly ews027_appBffAppVersionRead = 'bus-app-bff-delphi-app-version-read';
    static readonly ews027_appBffUserVersionSave = 'bus-app-bff-delphi-user-version-save';

    /**
     * A versao que o aparelho do morador esta rodando.
     *
     * Canal proprio, e nao um campo a mais no `appUserSave`: a tela de gravacao
     * do morador manda o cadastro inteiro, e esta chamada e do boot do app, sem
     * nada mais para dizer.
     */
    static readonly ews034_appBffUserVersionSave = 'bus-app-bff-condo-user-version-save';

    /**
     * A escolha do morador por receber aviso no WhatsApp.
     *
     * So a escrita ganha canal: a leitura ja viaja no `appUserRead`, no campo
     * `notifyWhatsapp`, e uma chamada a mais para buscar um booleano que a tela
     * ja tem em maos seria ida perdida.
     */
    static readonly ews027_appBffWppNotificationSave = 'bus-app-bff-delphi-wpp-notification-save';
    static readonly ews034_appBffWppNotificationSave = 'bus-app-bff-condo-wpp-notification-save';

    /**
     * O bloqueio do morador pelo sindico.
     *
     * No legado e a conta inteira (`MLUSUARIO.STUSUARIO`), e nao o vinculo com
     * um modulocker: a rota do app carrega so o `IDUSUARIO`. Na plataforma nova
     * o equivalente e o estado de cada destinatario da pessoa.
     */
    static readonly ews027_appBffUserBlockSave = 'bus-app-bff-delphi-user-block-save';
    static readonly ews034_appBffUserBlockSave = 'bus-app-bff-condo-user-block-save';

    /**
     * Se quem desbloqueia e sindico ativo, na conferencia do `UnBlockUser` do
     * Delphi. O ews044 pergunta aos dois lados e, se um confirmar, desbloqueia
     * nos dois com `adminVerified`.
     */
    static readonly ews027_appBffManagerCheck = 'bus-app-bff-delphi-manager-check';
    static readonly ews034_appBffManagerCheck = 'bus-app-bff-condo-manager-check';

    /**
     * As autorizacoes que esperam o sindico.
     *
     * O morador que entra num modulocker sem aprovacao automatica fica
     * aguardando; estes canais listam quem espera e levam a decisao. No legado
     * e o vinculo em `MLGRUPOUSUARIO_MLUSUARIO`; na plataforma nova, o estado do
     * destinatario.
     */
    static readonly ews027_appBffPendingList = 'bus-app-bff-delphi-pending-list';
    static readonly ews027_appBffPendingDecide = 'bus-app-bff-delphi-pending-decide';

    /**
     * A senha de gestao do sindico.
     *
     * So o legado responde: a plataforma nova nao tem esse campo, e a gestao do
     * sindico vive no `MLUSUARIO.SENHA` junto do cadastro do morador.
     */
    static readonly ews027_appBffManagerPasswordRead = 'bus-app-bff-delphi-manager-password-read';
    static readonly ews027_appBffManagerPasswordSave = 'bus-app-bff-delphi-manager-password-save';
    static readonly ews027_appBffManagerLogin = 'bus-app-bff-delphi-manager-login';

    /**
     * Quantas encomendas em cada instalacao que o sindico administra.
     *
     * So o legado responde: encomenda e do ews006, que ainda nao expoe leitura
     * nem contagem -- e a plataforma nova nao tem tabela de transacao.
     */
    static readonly ews027_appBffPendingQuantity = 'bus-app-bff-delphi-pending-quantity';

    /**
     * O cancelamento de uma entrega pelo sindico, no legado.
     *
     * **Nao e uma escrita**: o equipamento precisa liberar a caixa antes, e so
     * com o aceite dele a transacao e abortada. Quem fala com o equipamento e o
     * ews005, pelo {@link ews005_legacyPurgeBox}; o ews027 orquestra e grava.
     */
    static readonly ews027_appBffCancelDelivery = 'bus-app-bff-delphi-cancel-delivery';

    /**
     * Os tickets de operacao do gestor, no legado.
     *
     * Sao quatro porque o comando do ticket muda em cada uma, e e ele que a
     * fechadura le para saber o que fazer. O ticket **nao vai ao equipamento**:
     * e a credencial que o gestor apresenta.
     *
     * O parque legado usa cahta; o novo usa ezvault, pelo ews006 e pelo ews034.
     */
    static readonly ews027_appBffAdminOpenBox = 'bus-app-bff-delphi-admin-open-box';
    static readonly ews027_appBffAdminCollect = 'bus-app-bff-delphi-admin-collect';
    static readonly ews027_appBffAdminAddItem = 'bus-app-bff-delphi-admin-add-item';
    static readonly ews027_appBffAdminBoxResolve = 'bus-app-bff-delphi-admin-box-resolve';

    /**
     * As caixas livres de uma instalacao, para a tela do gestor.
     *
     * Leitura pura: caixa sem locacao aberta. So o legado responde -- a
     * plataforma nova nao tem tabela de locacao, e o estado da caixa la vive no
     * ews008.
     */
    static readonly ews027_appBffEmptyBoxes = 'bus-app-bff-delphi-empty-boxes';

    /**
     * Concluir ou cancelar uma entrega cuja porta ficou aberta.
     *
     * **Nao e uma escrita**: o equipamento precisa aceitar a acao antes, e so
     * com o aceite o estado muda. Quem fala com o equipamento e o ews005, pelo
     * {@link ews005_legacyDoorResolve}; o ews027 orquestra e grava.
     */
    static readonly ews027_appBffResolveDelivery = 'bus-app-bff-delphi-resolve-delivery';

    /**
     * A permissao de usar o app, concedida e retirada pelo ews034.
     *
     * Sao as rotas `UserAdd` e `UserBlock` do Delphi, que o
     * `DelphiAdminRole` do ews034 chama como `ADD_APP` e `REMOVE_APP`. **Nao
     * e bloqueio de morador**: o nome `UserBlock` e heranca, e o efeito e
     * suspender o vinculo de grupo (`STUSUARIO = 3`).
     *
     * `FLUSERADM` do `UserAdd` decide se a pessoa entra como gestor ou como
     * destinatario comum.
     */
    static readonly ews027_appBffAppPermissionGrant = 'bus-app-bff-delphi-app-permission-grant';
    static readonly ews027_appBffAppPermissionRevoke = 'bus-app-bff-delphi-app-permission-revoke';

    /**
     * O sindico tira o morador de um ou mais modulockers.
     *
     * E o `DELETE /deleteUser`, cujo nome mente: o vinculo fica marcado como
     * removido (`STUSUARIO = 2`), e o cadastro do morador continua. O corpo
     * chega com o `IDMCM` em CSV, e e a lista inteira que vai junto -- o
     * Delphi resolve os grupos dos modulockers numa so escrita.
     */
    static readonly ews027_appBffUserRemoveFromMcm = 'bus-app-bff-delphi-user-remove-from-mcm';
    static readonly ews034_appBffPendingList = 'bus-app-bff-condo-pending-list';
    static readonly ews034_appBffPendingDecide = 'bus-app-bff-condo-pending-decide';

    /**
     * O ticket de abertura de caixa pelo gestor, na plataforma nova.
     *
     * O ews034 e quem responde porque a validade sai do condominio
     * (`CondoModel.validityMinutes`) e o gestor e do cadastro dele. Quem gera o
     * ticket e o ews007, pelo canal `ezVaultCreateAdminOpenBoxTicket`.
     *
     * As outras tres operacoes do gestor — coleta, adicao de item e resolucao
     * de porta — falam de uma **entrega**, e entrega e do ews006.
     */
    static readonly ews034_appBffAdminOpenBoxTicket = 'bus-app-bff-condo-admin-open-box-ticket';

    /**
     * A credencial permanente do sindico, na plataforma nova.
     *
     * E o QR que ele mostra ao entregador dos Correios — nao um ticket de
     * operacao. O legado a emite com **cinco anos e 99 aberturas**
     * (`getCredencialSindico`), e e essa a diferenca para o canal acima: mesma
     * validacao e mesmo gerador, outra validade e outro numero de creditos.
     */
    static readonly ews034_appBffManagerCredential = 'bus-app-bff-condo-manager-credential';

    /**
     * O gestor da plataforma nova, pelo telefone.
     *
     * Existe porque o ews006 fala por `adminId` -- o uuid do gestor -- e o
     * ews044 so conhece o `IDUSUARIO` do app e o telefone. A traducao mora no
     * ews034, que e o dono do cadastro de gestor; assim o ews006 continua com a
     * mesma linguagem.
     */
    static readonly ews034_appBffAgentByPhone = 'bus-app-bff-condo-agent-by-phone';

    /**
     * Os aparelhos dos sindicos de um condominio, para o alerta da porta aberta.
     *
     * E o par do `SenderAdmPushNotification` do Delphi, que manda o push a todo
     * usuario com `FLUSERADM = 1` nos grupos do condominio. Aqui o sindico e o
     * gestor com acesso ao app de gestao, e o aparelho e o da conta de morador
     * com o mesmo telefone — e la que o app de gestao grava o token.
     */
    static readonly ews034_appBffManagerDevices = 'bus-app-bff-condo-manager-devices';

    /**
     * O sindico tira o morador de um ou mais modulockers, na plataforma nova.
     *
     * A contrapartida do `deleteUser` do legado, na modelagem de ca: o vinculo
     * do destinatario e com o **condominio**, e nao com cada equipamento, entao
     * o alcance equivalente e o condominio a que o modulocker pertence.
     *
     * Como no legado, nada e apagado — o destinatario fica `Inactive`. Quem
     * apaga e a recusa de autorizacao, que ja usa `Deleted`.
     */
    static readonly ews034_appBffUserRemoveFromCondo = 'bus-app-bff-condo-user-remove-from-condo';

    /** O ack de um alerta so, quando o push chega ao aparelho. */
    static readonly ews003_appBffNotificationRead = 'bus-app-bff-notify-notification-read';

    /**
     * A versao publicada nas lojas, na plataforma nova.
     *
     * Quem responde e o ews023, que ja e o dono do release do app: `platform`,
     * `buildNumber` e o estado de publicacao sao dele. O `MLPARAME` do legado e
     * a copia velha da mesma informacao.
     */
    static readonly ews023_appBffAppVersionRead = 'bus-app-bff-update-app-version-read';

    /**
     * As credenciais de retirada, nas quatro visoes que os dois apps tem.
     *
     * `DeliveryStatus` e a sondagem que atualiza a lista que o app ja tem em
     * mao; `RecipientDelivery` e `SiteDelivery` sao as telas de condominio, uma
     * por morador e outra do condominio inteiro. `DeliveryRenew` e a unica
     * escrita do grupo: ela enfileira o comando que o servico de fila do Delphi
     * consome.
     */
    static readonly ews027_appBffDeliveryStatus = 'bus-app-bff-delphi-delivery-status';
    static readonly ews027_appBffRecipientDeliveryRead = 'bus-app-bff-delphi-recipient-delivery-read';
    static readonly ews027_appBffSiteDeliveryRead = 'bus-app-bff-delphi-site-delivery-read';
    static readonly ews027_appBffDeliveryRenew = 'bus-app-bff-delphi-delivery-renew';
    /** A credencial permanente do sindico, valida por cinco anos. */
    static readonly ews027_appManagerTicket = 'bus-app-bff-delphi-manager-ticket';
    /**
     * A janela de acesso de gestao, da `MLUSUARIOADMACESSO`.
     *
     * E leitura pura e devolve uma linha por dia da semana: quem decide qual
     * delas vale agora e o ews044, que e quem conhece o relogio do app. O fuso
     * vai junto porque a janela e gravada em hora local do modulocker.
     */
    static readonly ews027_appManagerAccess = 'bus-app-bff-delphi-manager-access';

    /**
     * O cadastro do morador pelo QRCode do modulocker, no legado.
     *
     * Sao os mesmos passos que o ews034 atende pelos canais `ews034_app*`, do
     * outro lado da migracao. Os identificadores aqui sao os do legado —
     * `IDMCM` e `IDUSUARIO` inteiros —, e nao uuid.
     *
     * A leitura do passo final continua no `ews027_appBffUserRead` acima: o
     * `GET /clientUserApp` e a raiz do contrato e serve muito mais tela do que o
     * cadastro.
     */
    static readonly ews027_appQrCodeResolve = 'bus-app-bff-delphi-qrcode-resolve';
    static readonly ews027_appActivationStart = 'bus-app-bff-delphi-activation-start';
    /**
     * Reenvia o codigo de ativacao para quem **ja tem cadastro**.
     *
     * Tres telas do app caem aqui, e a diferenca entre elas e so como o morador
     * e localizado e para qual numero o codigo vai: o destinatario que ja existe
     * (por telefone), o "reenviar codigo" (por `IDUSUARIO`) e a troca de numero
     * (por `IDUSUARIO`, com o numero novo no corpo).
     */
    static readonly ews027_appActivationResend = 'bus-app-bff-delphi-activation-resend';
    static readonly ews027_appActivationCheck = 'bus-app-bff-delphi-activation-check';
    static readonly ews027_appLogin = 'bus-app-bff-delphi-login';
    /** `renew`, e nao `ensure`: no legado a chave de dados rotaciona. */
    static readonly ews027_appRenewGuid = 'bus-app-bff-delphi-renew-guid';
    static readonly ews027_appUserSave = 'bus-app-bff-delphi-user-save';
    /** A troca do telefone do destinatario, pelo app do sindico. Ver o par no ews034. */
    static readonly ews027_appUserPhoneChange = 'bus-app-bff-delphi-user-phone-change';
    static readonly ews027_appComplementStandard = 'bus-app-bff-delphi-complement-standard';

    static readonly ews034_appBffUserRead = 'bus-app-bff-condo-user-read';
    static readonly ews034_appBffRecipientSearch = 'bus-app-bff-condo-recipient-search';

    static readonly ews006_appBffDeliveryRead = 'bus-app-bff-transaction-delivery-read';

    /**
     * A sondagem de status da lista que o app ja tem em mao, do lado da
     * plataforma nova. Par do `ews027_appBffDeliveryStatus`: responde pelo
     * inteiro da entrega em qualquer estado, e nao so pelos abertos que a
     * leitura acima devolve.
     */
    static readonly ews006_appBffDeliveryStatus = 'bus-app-bff-transaction-delivery-status';

    /**
     * Quantas entregas por condominio, nos estados pedidos — o `QtdTransaction`
     * do app do sindico, do lado da plataforma nova. Par do
     * `ews027_appBffPendingQuantity`.
     */
    static readonly ews006_appBffDeliveryCount = 'bus-app-bff-transaction-delivery-count';

    /**
     * As entregas em aberto de cada destinatario, nos equipamentos pedidos — o
     * `QTDTRANSACAO` e a ordem por `ENCOMENDA` da busca de destinatarios do
     * sindico. Quem pergunta e o ews034, que conhece a pessoa por tras de cada
     * destinatario; o par legado e a propria consulta do ews027.
     */
    static readonly ews006_appBffRecipientDeliveryCount = 'bus-app-bff-transaction-recipient-delivery-count';

    /**
     * As entregas de um condominio, ou so as de um morador nele — as listas de
     * entregas do app do sindico, do lado da plataforma nova. Par do
     * `ews027_appBffSiteDeliveryRead` e do `ews027_appBffRecipientDeliveryRead`.
     */
    static readonly ews006_appBffCondoDeliveryRead = 'bus-app-bff-transaction-condo-delivery-read';

    /**
     * Os tickets de operacao do gestor sobre uma entrega.
     *
     * O ews006 ja faz as tres (`DeliveryActionsService`), inclusive a guarda de
     * estado da entrega antes de emitir. Estes canais so as expoem ao app —
     * nenhuma regra nova mora do lado de ca.
     */
    static readonly ews006_appBffCollectTicket = 'bus-app-bff-transaction-collect-ticket';
    static readonly ews006_appBffAppendTicket = 'bus-app-bff-transaction-append-ticket';
    static readonly ews006_appBffBoxResolveTicket = 'bus-app-bff-transaction-box-resolve-ticket';

    /**
     * A renovacao e o cancelamento de uma entrega, pelo app do gestor.
     *
     * Como os tickets acima, o ews006 ja faz as duas
     * (`DeliveryActionsService.renew` e `.cancel`), com a guarda de estado, o
     * aviso ao equipamento e a confirmacao. Estes canais so as expoem ao app.
     *
     * Vao **uma entrega por chamada**: o app opera sobre a entrega aberta na
     * tela, e o lote do backoffice e outra porta.
     */
    static readonly ews006_appBffDeliveryRenew = 'bus-app-bff-transaction-delivery-renew';
    static readonly ews006_appBffDeliveryCancel = 'bus-app-bff-transaction-delivery-cancel';

    static readonly ews003_appBffAlertRead = 'bus-app-bff-notify-alert-read';

    /**
     * Envio de SMS pela Comtele, no ews003.
     *
     * O ews003 ja concentra push e WhatsApp; SMS entra pelo mesmo lugar. Quem
     * pede e o cadastro do app, que precisa mandar o codigo de ativacao.
     */
    static readonly ews003_smsSendActivationToken = 'bus-ews003-sms-activation-token';
    // Modem CPE (dispositivos de rede) — mesma divisao do MLSW: so o ews033 toca
    // no broker. O aparelho fala com o ews033, que encaminha ao ews045 por estes
    // patterns; e o ews045 pede acao ao ews033 pelos patterns do
    // modem-iot-caller. Os dois servicos conversam apenas por aqui.

    // device -> ews033 -> ews045
    static readonly ews045_modemKeepaliveWrite = 'bus-modem-keepalive-write';
    static readonly ews045_modemTelemetryWrite = 'bus-modem-telemetry-write';
    static readonly ews045_modemFindBySerial = 'bus-modem-find-by-serial';
    /** O que alguem alterou na pagina local do aparelho, ja aplicado nele. */
    static readonly ews045_modemLocalSettingsWrite = 'bus-modem-local-settings-write';
    /** Fim do pulso de reset pedido pelo `ews033_modemResetPulse`. */
    static readonly ews045_modemResetPulseWrite = 'bus-modem-reset-pulse-write';

    // ews045 -> ews033 -> device
    static readonly ews033_modemRpcForward = 'bus-modem-iot-caller-rpc-forward';
    static readonly ews033_modemStatusRead = 'bus-modem-iot-caller-status-read';
    static readonly ews033_modemDiagnosticsRead = 'bus-modem-iot-caller-diagnostics-read';
    static readonly ews033_modemPdpRecreate = 'bus-modem-iot-caller-pdp-recreate';
    static readonly ews033_modemReboot = 'bus-modem-iot-caller-reboot';
    /** Ordem de atualizacao remota do modem, nascida da campanha do ews023. */
    static readonly ews033_modemOtaUpdate = 'bus-modem-iot-caller-ota-update';
    /** Avisa o aparelho de que ha settings novas para buscar. */
    static readonly ews033_modemSettingsRefetch = 'bus-modem-iot-caller-settings-refetch';
    /** Pisca o LED do aparelho por 10 s, para achar qual e' na bancada. */
    static readonly ews033_modemIdentify = 'bus-modem-iot-caller-identify';
    /** Pulso na linha de reset do equipamento ligado ao modem; o fim volta pelo `ews045_modemResetPulseWrite`. */
    static readonly ews033_modemResetPulse = 'bus-modem-iot-caller-reset-pulse';

    // Monitoracao de plataforma (ews038). Cada servico responde pelo que so ele
    // enxerga: o ews038 agrega os indicadores e encaminha a acao de reparo de
    // volta ao dono do dado, sem tocar no banco alheio.
    static readonly ews006_platformHealthProbe  = 'bus-ews006-platform-health-probe';
    static readonly ews006_platformHealthAction = 'bus-ews006-platform-health-action';
    static readonly ews033_platformHealthProbe  = 'bus-ews033-platform-health-probe';
    static readonly ews033_platformHealthAction = 'bus-ews033-platform-health-action';
    static readonly ews003_platformHealthProbe  = 'bus-ews003-platform-health-probe';
    static readonly ews003_platformHealthAction = 'bus-ews003-platform-health-action';

    // Parametros persistidos de cada servico (ec031.service-settings-editor). O
    // mesmo par de cmd vale para todos: o roteamento e' pela fila do servico.
    static readonly serviceSettingsGet = 'bus-service-settings-get';
    static readonly serviceSettingsPut = 'bus-service-settings-put';

    /** Cauda do log do dispositivo, para os indicadores que so' o log tem. */
    static readonly ews033_deviceSystemLogTail = 'bus-ews033-device-system-log-tail';

    /** Criacoes de encomenda do dispositivo com sincronizacao esgotada, o religar e o encerrar delas. */
    static readonly ews033_deliveryInboxExhaustedList = 'bus-ews033-delivery-inbox-exhausted-list';
    static readonly ews033_deliveryInboxRetrigger     = 'bus-ews033-delivery-inbox-retrigger';
    static readonly ews033_deliveryInboxTimeline      = 'bus-ews033-delivery-inbox-timeline';
    static readonly ews033_deliveryInboxSummary       = 'bus-ews033-delivery-inbox-summary';
    static readonly ews033_deliveryInboxDiscard       = 'bus-ews033-delivery-inbox-discard';

    /** Envios de destinatario ao dispositivo que nao se completaram, o religar, o cancelar e a linha do tempo. */
    static readonly ews033_residentOutboxFailedList = 'bus-ews033-resident-outbox-failed-list';
    static readonly ews033_residentOutboxRetrigger  = 'bus-ews033-resident-outbox-retrigger';
    static readonly ews033_residentOutboxTimeline   = 'bus-ews033-resident-outbox-timeline';
    static readonly ews033_residentOutboxCancel     = 'bus-ews033-resident-outbox-cancel';

    /** Falhas da criacao de encomenda registradas pelo ews006, e quais sao permanentes. */
    static readonly ews006_deliveryCreateFailures = 'bus-ews006-delivery-create-failures';

    /**
     * Apoio a teste do app, so' no ambiente de dev.
     *
     * O ews044 os expoe por HTTP para a suite que joga o papel do app: o que o
     * app recebe por fora da API (o codigo do SMS) e o que so' o armario faz
     * (entregar, retirar). O QRCode nao entra aqui: o ews044 o pede pelos
     * mesmos comandos que o armario usa. Quem responde so' registra o
     * handler com `TEST_SUPPORT_ENABLED=true`, que existe apenas nos values de
     * dev do chart — fora dele o comando fica sem consumidor.
     */
    static readonly ews034_devActivationCode = 'bus-ews034-dev-activation-code';
    static readonly ews034_devCondo = 'bus-ews034-dev-condo';
    static readonly ews034_devMakeManager = 'bus-ews034-dev-make-manager';
    static readonly ews034_devDeliveryRecipient = 'bus-ews034-dev-delivery-recipient';
    /** O morador cadastrado sem app, como a portaria ou o backoffice cadastram. */
    static readonly ews034_devRecipientCreate = 'bus-ews034-dev-recipient-create';
    static readonly ews006_devDeliveryCreate = 'bus-ews006-dev-delivery-create';
    static readonly ews006_devDeliveryPickup = 'bus-ews006-dev-delivery-pickup';
    static readonly ews027_devActivationCode = 'bus-ews027-dev-activation-code';
    static readonly ews027_devModulocker = 'bus-ews027-dev-modulocker';
    static readonly ews027_devMakeManager = 'bus-ews027-dev-make-manager';
    static readonly ews027_devDeliveryCreate = 'bus-ews027-dev-delivery-create';
    static readonly ews027_devDeliveryPickup = 'bus-ews027-dev-delivery-pickup';
    /** O morador convidado pelo sindico no backoffice, sem app. */
    static readonly ews027_devRecipientCreate = 'bus-ews027-dev-recipient-create';

    // Monitor de conexao do modem. O ews033 assina os eventos de conexao do
    // broker e os repassa ao ews045; o ews045 confere periodicamente as sessoes
    // abertas no broker, para que um evento perdido nao apague a transicao.
    /** ews033 -> ews045: o modem conectou ou desconectou do broker. */
    static readonly ews045_modemBrokerEventWrite = 'bus-modem-broker-event-write';
    /** ews045 -> ews033: as sessoes abertas no broker, com o inicio de cada uma. */
    static readonly ews033_modemBrokerSessions = 'bus-ews033-modem-broker-sessions';
    /** Os usuarios ativos do backoffice com algum dos perfis pedidos, pelo nome do perfil. */
    static readonly ews002_backofficeUsersByProfiles = 'bus-ews002-backoffice-users-by-profiles';
}

/**
 * Um Client para cada serviço
 */
export class MessageBusClients {
    static readonly busClient: string = 'MESSAGE_BUS_CLIENT';
    static readonly busWppClient: string = 'BUS_WPP_CLIENT';
    static readonly busSelfStorageClient: string = 'BUS_SELF_STORAGE_CLIENT';
    static readonly busPaymentClient: string = 'BUS_PAYMENT_CLIENT';
    static readonly busUserClient: string = 'BUS_USER_CLIENT';
    static readonly busEws006Client: string = 'BUS_EWS_006_CLIENT';
    static readonly busEws007Client: string = 'BUS_EWS_007_CLIENT';
    static readonly busEws008Client: string = 'BUS_EWS_008_CLIENT';
    static readonly busEws023Client: string = 'BUS_EWS_023_CLIENT';
    static readonly busEws026Client: string = 'BUS_EWS_026_CLIENT';
    static readonly busEws027Client: string = 'BUS_EWS_027_CLIENT';
    static readonly busEws032Client: string = 'BUS_EWS_032_CLIENT';
    static readonly busEws033Client: string = 'BUS_EWS_033_CLIENT';
    static readonly busEws034Client: string = 'BUS_EWS_034_CLIENT';
    static readonly busEws036Client: string = 'BUS_EWS_036_CLIENT';
    static readonly busEws044Client: string = 'BUS_EWS_044_CLIENT';
    static readonly busEws045Client: string = 'BUS_EWS_045_CLIENT';
    static readonly busEws038Client: string = 'BUS_EWS_038_CLIENT';
}

// Uma fila para cada serviço
export class MessageBusClientsQueues {
    static readonly busClientQueue: string = 'modulocker_message_bus';
    static readonly busWppClientQueue: string = 'wpp-message-bus';
    static readonly busSelfStorageClientQueue: string = 'self.storage.message.bus';
    static readonly busPaymentClientQueue: string = 'payment.message.bus';
    static readonly busUserClientQueue: string = 'user.message.bus';
    static readonly busEws006ClientQueue: string = 'ews006.message.bus';
    static readonly busEws007ClientQueue: string = 'ews007.message.bus';
    static readonly busEws008ClientQueue: string = 'ews008.message.bus';
    static readonly busEws023ClientQueue: string = 'ews023.message.bus';
    static readonly busEws013ClientQueue: string = 'ews013.message.bus';
    static readonly busEws026ClientQueue: string = 'ews026.message.bus';
    static readonly busEws027ClientQueue: string = 'ews027.message.bus';
    static readonly busEws032ClientQueue: string = 'ews032.message.bus';
    static readonly busEws033ClientQueue: string = 'ews033.message.bus';
    static readonly busEws034ClientQueue: string = 'ews034.message.bus';
    static readonly busEws036ClientQueue: string = 'ews036.message.bus';
    static readonly busEws044ClientQueue: string = 'ews044.message.bus';
    static readonly busEws045ClientQueue: string = 'ews045.message.bus';
    static readonly busEws038ClientQueue: string = 'ews038.message.bus';
}