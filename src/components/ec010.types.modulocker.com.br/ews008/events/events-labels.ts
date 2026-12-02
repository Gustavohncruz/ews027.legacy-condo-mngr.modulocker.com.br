import { DeviceEventsType } from './events.enum';

export const DeviceEventsTypeLabels: Record<keyof typeof DeviceEventsType, string> = {
    POWER_UP: 'Inicialização do APP',

    POWER_SUPPLY_ALIVE: 'Módulo de potência online',
    POWER_SUPPLY_DEAD: 'Módulo de potência offline',

    SENTINEL_ALIVE: 'Controladora online',
    SENTINEL_DEAD: 'Controladora offline',

    CONNECTED_TO_BROKER: 'Conectado ao broker',
    DISCONNECTED_FROM_BROKER: 'Desconectado do broker',

    BRIDGE_ALIVE: 'Bridge online',
    BRIDGE_DEAD: 'Bridge offline',

    DRIVER_ALIVE: 'Driver online',
    DRIVER_DEAD: 'Driver offline',

    CAMERA_DETECTED: 'Câmera detectada',
    CAMERA_DISCONNECTED: 'Câmera desconectada',

    FAULT_ON_OUTPUT_TABLET: 'Falha na saída da IHM',
    FAULT_ON_OUTPUT_RASPBERRY: 'Falha na saída do Módulo Cartão',
    FAULT_ON_OUTPUT_BRIDGES: 'Falha na saída das bridges',
    FAULT_ON_OUTPUT_DRIVERS: 'Falha na saída dos drivers',

    RESTORED_ON_OUTPUT_TABLET: 'Saída da IHM restaurada',
    RESTORED_ON_OUTPUT_RASPBERRY: 'Saída do Módulo Cartão restaurada',
    RESTORED_ON_OUTPUT_BRIDGES: 'Saída das bridges restaurada',
    RESTORED_ON_OUTPUT_DRIVERS: 'Saída dos drivers restaurada',

    SENTINEL_INPUT_1_TAMPERED: 'Tamper 1 da controladora violado',
    SENTINEL_INPUT_2_TAMPERED: 'Tamper 2 da controladora violado',

    SENTINEL_INPUT_1_RESTORED: 'Tamper 1 da controladora restaurado',
    SENTINEL_INPUT_2_RESTORED: 'Tamper 2 da controladora restaurado',

    DEVICE_PROCEDURE_EXECUTED: 'Comando remoto executado',
    DEVICE_SHADOW_READED: 'Status lido',

    DOOR_OPEN_REQUESTED: 'Abertura de porta solicitada',
    DOOR_OPEN_FAULT: 'Falha na abertura da porta',
    DOOR_OPEN_SUCCESS: 'Porta aberta com sucesso',
    DOOR_CLOSED: 'Porta fechada',
    DOOR_LEFT_OPEN: 'Porta deixada aberta',

    DRIVER_AUXILIAR_TAMPERED: 'Tamper driver violado',
    DRIVER_AUXILIAR_RESTORED: 'Tamper driver restaurado',

    SMPS_AC_OUT: 'Energia AC ausente',
    SMPS_AC_RESTORED: 'Energia AC restaurada',

    SMPS_BATTERY_DISCONNECTED: 'Bateria desconectada',
    SMPS_BATTERY_CONNECTED: 'Bateria conectada',

    SETTINGS_DRIVER_ENROLLED: 'Driver cadastrado nas configurações',
    SETTINGS_DRIVER_UNENROLLED: 'Driver removido das configurações',
    SETTINGS_DRIVER_LOCKED: 'Driver bloqueado nas configurações',
    SETTINGS_DRIVER_UNLOCKED: 'Driver desbloqueado nas configurações',

    SETTINGS_BRIDGE_ENROLLED: 'Bridge cadastrada nas configurações',
    SETTINGS_BRIDGE_UNENROLLED: 'Bridge removida das configurações',
    SETTINGS_BRIDGE_LOCKED: 'Bridge bloqueada nas configurações',
    SETTINGS_BRIDGE_UNLOCKED: 'Bridge desbloqueada nas configurações',

    DRIVER_DOOR_TAMPERED: 'Porta do box violada',
    DRIVER_DOOR_RESTORED: 'Porta do box restaurada',

    QRCODE_RECIVED_INVALID: 'QR code inválido recebido',
    QRCODE_EZVAULT_RECEIVED: 'QR code EZVault recebido',

    MENU_SETTINGS_ACCESS: 'Menu de configurações acessado',
    MENU_SETTINGS_CLOSED: 'Menu de configurações fechado',

    ADMIN_OPEN_BULK_BOX: 'Abertura administrativa em lote de box',
    ADMIN_OPEN_BULK_BOX_ERROR: 'Erro na abertura administrativa em lote de box',
    ADMIN_OPEN_BULK_DOOR_CLOSED: 'Porta fechada em abertura administrativa em lote',
    ADMIN_OPEN_BULK_DOOR_LEFT_OPEN: 'Porta deixada aberta em abertura administrativa em lote',

    ADMIN_OPEN_SINGLE_BOX: 'Abertura administrativa de box',
    ADMIN_OPEN_SINGLE_BOX_ERROR: 'Erro na abertura administrativa de box',
    ADMIN_OPEN_SINGLE_DOOR_CLOSED: 'Porta fechada em abertura administrativa',
    ADMIN_OPEN_SINGLE_DOOR_LEFT_OPEN: 'Porta deixada aberta em abertura administrativa',

    UPDATE_APK_SCHEDULED: 'Atualização do APK agendada',
    UPDATE_APK_DOWNLOAD_STARTED: 'Download do APK iniciado',
    UPDATE_APK_DOWNLOAD_PROGRESS: 'Progresso do download do APK',
    UPDATE_APK_DOWNLOAD_FAILED: 'Falha no download do APK',
    UPDATE_APK_DOWNLOAD_COMPLETED: 'Download do APK concluído',
    UPDATE_APK_SIGNATURE_FAILED: 'Falha na assinatura do APK',
    UPDATE_APK_VERSION_REJECTED: 'Versão do APK rejeitada',
    UPDATE_APK_INSTALL_STARTED: 'Instalação do APK iniciada',
    UPDATE_APK_INSTALL_FAILED: 'Falha na instalação do APK',
    UPDATE_APK_COMPLETED: 'Atualização do APK concluída',
    UPDATE_APK_CANCELED: 'Atualização do APK cancelada',
    UPDATE_APK_REQUEST_PERSISTED: 'Solicitação de atualização do APK persistida',
    UPDATE_APK_RECOVERED_FROM_LOCK: 'Atualização do APK recuperada após bloqueio',
    UPDATE_APK_SUPERSEDED: 'Atualização do APK substituída por outra',

    SYSTEM_RESET_REQUESTED: 'Reinício do sistema solicitado',

    MAINTENANCE_ACCESSED_BY_CODE: 'Manutenção acessada por código',

    UPDATE_FIRMWARE_APPLY_STARTED: 'Atualização do firmware iniciada',
    UPDATE_FIRMWARE_RESET_TRIGGERED: 'Reinício para atualização de firmware disparado',
    UPDATE_FIRMWARE_PENDING_FOUND: 'Atualização de firmware pendente encontrada',
    UPDATE_FIRMWARE_COMPLETED: 'Atualização de firmware concluída',
    UPDATE_FIRMWARE_FAILED: 'Falha na atualização de firmware',
    UPDATE_FIRMWARE_CONFIRM_FAILED: 'Falha na confirmação da atualização de firmware',

    DEVICE_ASSET_UPLOAD_STARTED: 'Upload de backup do device iniciado',
    DEVICE_ASSET_UPLOAD_COMPLETED: 'Upload de backup do device concluído',
    DEVICE_ASSET_UPLOAD_FAILED: 'Falha no upload de backup do device',
    DEVICE_ASSET_DOWNLOAD_STARTED: 'Download de backup do device iniciado',
    DEVICE_ASSET_DOWNLOAD_COMPLETED: 'Download de backup do device concluído',
    DEVICE_ASSET_DOWNLOAD_FAILED: 'Falha no download de backup do device',
    DEVICE_ASSET_RESTORE_SCHEDULED: 'Restauração de backup do device agendada',
    DEVICE_ASSET_RESTORE_APPLIED: 'Restauração de backup do device aplicada',
    DEVICE_ASSET_RESTORE_FAILED: 'Falha na restauração de backup do device',

    DRIVER_DOOR_NORMALIZED: 'Violação de porta normalizada (procedimento)',
    NORMALIZED_BY_TERMINAL: 'Violação normalizada via terminal',

    DRIVER_BLOCKED_BY_PROCEDURE: 'Box bloqueado por procedimento',
    DRIVER_UNBLOCKED_BY_PROCEDURE: 'Box desbloqueado por procedimento',
    DRIVER_BLOCKED_BY_CONSECTIVE_FAIL_ON_DELIVERY: 'Box bloqueado por falhas consecutivas na entrega',

    DRIVER_BLOCKED_BY_TERMINAL: 'Box bloqueado via terminal',
    DRIVER_UNBLOCKED_BY_TERMINAL: 'Box desbloqueado via terminal',

    CORREIOS_DELIVERER_LOGGED_IN: 'Carteiro autenticado',
    CORREIOS_MANAGER_LOGGED_IN: 'Síndico autenticado',
    CORREIOS_LOGIN_FAILED: 'Falha na autenticação Correios',
    CORREIOS_DELIVERER_LOGGED_OFF: 'Sessão Correios encerrada',
    CORREIOS_DELIVERY_DONE: 'Entrega do carteiro concluída',
    CORREIOS_PICKUP_DONE: 'Retirada da encomenda (Correios)',
    CORREIOS_NO_BOX_AVAILABLE: 'Nenhum box disponível (Correios)',
    CORREIOS_NO_BOX_OF_SIZE: 'Nenhum box do tamanho solicitado (Correios)',
    CORREIOS_BOX_BLOCKED: 'Box bloqueado por erro de abertura (Correios)',
    CORREIOS_BOX_UNBLOCKED: 'Box normalizado (Correios)',
    CORREIOS_CLOCK_ADJUSTED: 'Relógio ajustado (Correios)',

    BATTERY_TEST_STARTED: 'Teste de bateria iniciado',
    BATTERY_TEST_PASS: 'Teste de bateria aprovado',
    BATTERY_TEST_REPROVE: 'Teste de bateria reprovado',

    DOOR_OPEN_BY_TERMINAL: 'Porta aberta pelo terminal local',

    ADMIN_CORREIOS_LOGIN: 'Acesso Correios por administrador',
    ADMIN_CORREIOS_LOGOUT: 'Sessão Correios do administrador encerrada',

    DETECTADO_WIFI_TURNED_OFF: 'WiFi encontrado desligado',
    WIFI_TURNED_ON_BY_APP: 'WiFi religado pelo app',
    WIFI_TURN_ON_FAILED: 'Falha ao religar o WiFi',
    DETECTADO_MOBILE_DATA_DOWN: 'Dados móveis sem conexão',

    OCR_DECODED_LABEL: 'Etiqueta lida por OCR',
    OCR_NOTFOUND_USER: 'Etiqueta lida sem destinatário no condomínio',

    BT_LINK_DOWN: 'Link Bluetooth caiu',
    BT_LINK_UP: 'Link Bluetooth restabelecido',
    BT_PAIRING_LOST: 'Pareamento do módulo perdido',
    BT_PAIRING_RESTORED: 'Módulo pareado novamente',

    AUTO_RESET_SIM_STARTED: 'Teste de auto-reset iniciado',
    AUTO_RESET_SIM_TICK: 'Teste de auto-reset em andamento',
    AUTO_RESET_SIM_CONFIRMED: 'Auto-reset confirmado pelo hardware',
    AUTO_RESET_SIM_GUARD_FIRED: 'Auto-reset não ocorreu: app reiniciado',
    AUTO_RESET_SIM_CANCELLED: 'Teste de auto-reset cancelado',

    SDCARD_MISSING: 'Cartão de memória não detectado: câmeras sem gravar',
    SDCARD_RESTORED: 'Cartão de memória detectado novamente',

    CAMERA_FAILURE_DETECTED: 'Câmera fora do ar',
    CAMERA_RESET_APPLIED: 'Câmera reiniciada por corte de energia',
    CAMERA_UNSTABLE: 'Câmera instável: quedas frequentes na semana',
    CAMERA_RECOVERED: 'Câmera voltou a funcionar',

    ALARM_VIOLATION: 'Alarme: entrada em violação',
    ALARM_NORMALIZED: 'Alarme: entrada normalizada',
    ALARM_DISABLED: 'Alarme desligado temporariamente',
    ALARM_SIREN_INHIBITED: 'Sirene inibida temporariamente',
    ALARM_REARMED: 'Alarme rearmado',
    ALARM_SIREN_DISCONNECTED: 'Sirene desconectada da fonte',
    ALARM_SIREN_CONNECTED: 'Sirene reconectada à fonte',

    UI_FROZEN: 'Tela congelada: app reiniciado pelo watchdog',

    OPEN_BY_PANEL: 'Porta aberta pelo painel (autorizada por gestor)',

    INSPECTION_OPEN_STARTED: 'Inspeção: abertura de boxes iniciada por QR',
    INSPECTION_BOX_OPENED: 'Inspeção: box aberto',
    INSPECTION_BOX_OPEN_ERROR: 'Inspeção: falha ao abrir box',
    INSPECTION_BOX_CLOSED: 'Inspeção: box fechado',
    INSPECTION_BOX_LEFT_OPEN: 'Inspeção: box deixado aberto',

    ETHERNET_ADDRESS_LOST: 'Rede cabeada sem endereço com o cabo ligado',
    ETHERNET_RESTARTED_BY_APP: 'Rede cabeada religada pelo app',
};
