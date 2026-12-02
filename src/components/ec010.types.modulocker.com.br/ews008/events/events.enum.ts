export enum DeviceEventsType {
    POWER_UP = 'POWER_UP',

    POWER_SUPPLY_ALIVE = 'POWER_SUPPLY_ALIVE',
    POWER_SUPPLY_DEAD  = 'POWER_SUPPLY_DEAD',

    SENTINEL_ALIVE = 'SENTINEL_ALIVE',
    SENTINEL_DEAD  = 'SENTINEL_DEAD',

    CONNECTED_TO_BROKER = 'CONNECTED_TO_BROKER',
    DISCONNECTED_FROM_BROKER = 'DISCONNECTED_FROM_BROKER',

    BRIDGE_ALIVE = 'BRIDGE_ALIVE',
    BRIDGE_DEAD = 'BRIDGE_DEAD',

    DRIVER_ALIVE = 'DRIVER_ALIVE',
    DRIVER_DEAD = 'DRIVER_DEAD',

    CAMERA_DETECTED = 'CAMERA_DETECTED',
    CAMERA_DISCONNECTED = 'CAMERA_DISCONNECTED',

    FAULT_ON_OUTPUT_TABLET = 'FAULT_ON_OUTPUT_TABLET',
    FAULT_ON_OUTPUT_RASPBERRY = 'FAULT_ON_OUTPUT_RASPBERRY',
    FAULT_ON_OUTPUT_BRIDGES = 'FAULT_ON_OUTPUT_BRIDGES',
    FAULT_ON_OUTPUT_DRIVERS = 'FAULT_ON_OUTPUT_DRIVERS',

    RESTORED_ON_OUTPUT_TABLET = 'RESTORED_ON_OUTPUT_TABLET',
    RESTORED_ON_OUTPUT_RASPBERRY = 'RESTORED_ON_OUTPUT_RASPBERRY',
    RESTORED_ON_OUTPUT_BRIDGES = 'RESTORED_ON_OUTPUT_BRIDGES',
    RESTORED_ON_OUTPUT_DRIVERS = 'RESTORED_ON_OUTPUT_DRIVERS',

    SENTINEL_INPUT_1_TAMPERED = 'SENTINEL_INPUT_1_TAMPERED',
    SENTINEL_INPUT_2_TAMPERED = 'SENTINEL_INPUT_2_TAMPERED',

    SENTINEL_INPUT_1_RESTORED = 'SENTINEL_INPUT_1_RESTORED',
    SENTINEL_INPUT_2_RESTORED = 'SENTINEL_INPUT_2_RESTORED',

    DEVICE_PROCEDURE_EXECUTED = 'DEVICE_PROCEDURE_EXECUTED',
    DEVICE_SHADOW_READED = 'DEVICE_SHADOW_READED',

    DOOR_OPEN_REQUESTED = 'DOOR_OPEN_REQUESTED',
    DOOR_OPEN_FAULT = 'DOOR_OPEN_FAULT',
    DOOR_OPEN_SUCCESS = 'DOOR_OPEN_SUCCESS',
    DOOR_CLOSED = 'DOOR_CLOSED',
    DOOR_LEFT_OPEN = 'DOOR_LEFT_OPEN',

    DRIVER_AUXILIAR_TAMPERED = 'DRIVER_AUXILIAR_TAMPERED',
    DRIVER_AUXILIAR_RESTORED = 'DRIVER_AUXILIAR_RESTORED',

    SMPS_AC_OUT = 'SMPS_AC_OUT',
    SMPS_AC_RESTORED = 'SMPS_AC_RESTORED',

    SMPS_BATTERY_DISCONNECTED = 'SMPS_BATTERY_DISCONNECTED',
    SMPS_BATTERY_CONNECTED = 'SMPS_BATTERY_CONNECTED',

    SETTINGS_DRIVER_ENROLLED = 'SETTINGS_DRIVER_ENROLLED',
    SETTINGS_DRIVER_UNENROLLED = 'SETTINGS_DRIVER_UNENROLLED',
    SETTINGS_DRIVER_LOCKED = 'SETTINGS_DRIVER_LOCKED',
    SETTINGS_DRIVER_UNLOCKED = 'SETTINGS_DRIVER_UNLOCKED',

    SETTINGS_BRIDGE_ENROLLED = 'SETTINGS_BRIDGE_ENROLLED',
    SETTINGS_BRIDGE_UNENROLLED = 'SETTINGS_BRIDGE_UNENROLLED',
    SETTINGS_BRIDGE_LOCKED = 'SETTINGS_BRIDGE_LOCKED',
    SETTINGS_BRIDGE_UNLOCKED = 'SETTINGS_BRIDGE_UNLOCKED',

    DRIVER_DOOR_TAMPERED = 'DRIVER_DOOR_TAMPERED',
    DRIVER_DOOR_RESTORED = 'DRIVER_DOOR_RESTORED',

    QRCODE_RECIVED_INVALID = 'QRCODE_RECIVED_INVALID',
    QRCODE_EZVAULT_RECEIVED = 'QRCODE_EZVAULT_RECEIVED',

    MENU_SETTINGS_ACCESS = 'MENU_SETTINGS_ACCESS',
    MENU_SETTINGS_CLOSED = 'MENU_SETTINGS_CLOSED',

    ADMIN_OPEN_BULK_BOX = 'ADMIN_OPEN_BULK_BOX',
    ADMIN_OPEN_BULK_BOX_ERROR = 'ADMIN_OPEN_BULK_BOX_ERROR',
    ADMIN_OPEN_BULK_DOOR_CLOSED = 'ADMIN_OPEN_BULK_DOOR_CLOSED',
    ADMIN_OPEN_BULK_DOOR_LEFT_OPEN = 'ADMIN_OPEN_BULK_DOOR_LEFT_OPEN',

    ADMIN_OPEN_SINGLE_BOX = 'ADMIN_OPEN_SINGLE_BOX',
    ADMIN_OPEN_SINGLE_BOX_ERROR = 'ADMIN_OPEN_SINGLE_BOX_ERROR',
    ADMIN_OPEN_SINGLE_DOOR_CLOSED = 'ADMIN_OPEN_SINGLE_DOOR_CLOSED',
    ADMIN_OPEN_SINGLE_DOOR_LEFT_OPEN = 'ADMIN_OPEN_SINGLE_DOOR_LEFT_OPEN',

    UPDATE_APK_SCHEDULED = 'UPDATE_APK_SCHEDULED',
    UPDATE_APK_DOWNLOAD_STARTED = 'UPDATE_APK_DOWNLOAD_STARTED',
    UPDATE_APK_DOWNLOAD_PROGRESS = 'UPDATE_APK_DOWNLOAD_PROGRESS',
    UPDATE_APK_DOWNLOAD_FAILED = 'UPDATE_APK_DOWNLOAD_FAILED',
    UPDATE_APK_DOWNLOAD_COMPLETED = 'UPDATE_APK_DOWNLOAD_COMPLETED',
    UPDATE_APK_SIGNATURE_FAILED = 'UPDATE_APK_SIGNATURE_FAILED',
    UPDATE_APK_VERSION_REJECTED = 'UPDATE_APK_VERSION_REJECTED',
    UPDATE_APK_INSTALL_STARTED = 'UPDATE_APK_INSTALL_STARTED',
    UPDATE_APK_INSTALL_FAILED = 'UPDATE_APK_INSTALL_FAILED',
    UPDATE_APK_COMPLETED = 'UPDATE_APK_COMPLETED',
    UPDATE_APK_CANCELED = 'UPDATE_APK_CANCELED',
    UPDATE_APK_REQUEST_PERSISTED = 'UPDATE_APK_REQUEST_PERSISTED',
    UPDATE_APK_RECOVERED_FROM_LOCK = 'UPDATE_APK_RECOVERED_FROM_LOCK',
    UPDATE_APK_SUPERSEDED = 'UPDATE_APK_SUPERSEDED',

    SYSTEM_RESET_REQUESTED = 'SYSTEM_RESET_REQUESTED',

    MAINTENANCE_ACCESSED_BY_CODE = 'MAINTENANCE_ACCESSED_BY_CODE',

    UPDATE_FIRMWARE_APPLY_STARTED = 'UPDATE_FIRMWARE_APPLY_STARTED',
    UPDATE_FIRMWARE_RESET_TRIGGERED = 'UPDATE_FIRMWARE_RESET_TRIGGERED',
    UPDATE_FIRMWARE_PENDING_FOUND = 'UPDATE_FIRMWARE_PENDING_FOUND',
    UPDATE_FIRMWARE_COMPLETED = 'UPDATE_FIRMWARE_COMPLETED',
    UPDATE_FIRMWARE_FAILED = 'UPDATE_FIRMWARE_FAILED',
    UPDATE_FIRMWARE_CONFIRM_FAILED = 'UPDATE_FIRMWARE_CONFIRM_FAILED',

    DEVICE_ASSET_UPLOAD_STARTED = 'DEVICE_ASSET_UPLOAD_STARTED',
    DEVICE_ASSET_UPLOAD_COMPLETED = 'DEVICE_ASSET_UPLOAD_COMPLETED',
    DEVICE_ASSET_UPLOAD_FAILED = 'DEVICE_ASSET_UPLOAD_FAILED',
    DEVICE_ASSET_DOWNLOAD_STARTED = 'DEVICE_ASSET_DOWNLOAD_STARTED',
    DEVICE_ASSET_DOWNLOAD_COMPLETED = 'DEVICE_ASSET_DOWNLOAD_COMPLETED',
    DEVICE_ASSET_DOWNLOAD_FAILED = 'DEVICE_ASSET_DOWNLOAD_FAILED',
    DEVICE_ASSET_RESTORE_SCHEDULED = 'DEVICE_ASSET_RESTORE_SCHEDULED',
    DEVICE_ASSET_RESTORE_APPLIED = 'DEVICE_ASSET_RESTORE_APPLIED',
    DEVICE_ASSET_RESTORE_FAILED = 'DEVICE_ASSET_RESTORE_FAILED',

    DRIVER_DOOR_NORMALIZED = 'DRIVER_DOOR_NORMALIZED',
    NORMALIZED_BY_TERMINAL = 'NORMALIZED_BY_TERMINAL',

    DRIVER_BLOCKED_BY_PROCEDURE = 'DRIVER_BLOCKED_BY_PROCEDURE',
    DRIVER_UNBLOCKED_BY_PROCEDURE = 'DRIVER_UNBLOCKED_BY_PROCEDURE',
    DRIVER_BLOCKED_BY_CONSECTIVE_FAIL_ON_DELIVERY = 'DRIVER_BLOCKED_BY_CONSECTIVE_FAIL_ON_DELIVERY',

    DRIVER_BLOCKED_BY_TERMINAL = 'DRIVER_BLOCKED_BY_TERMINAL',
    DRIVER_UNBLOCKED_BY_TERMINAL = 'DRIVER_UNBLOCKED_BY_TERMINAL',

    // Modo Correios (fluxo do carteiro) — espelha EventType 98-108 do device.
    CORREIOS_DELIVERER_LOGGED_IN = 'CORREIOS_DELIVERER_LOGGED_IN',
    CORREIOS_MANAGER_LOGGED_IN = 'CORREIOS_MANAGER_LOGGED_IN',
    CORREIOS_LOGIN_FAILED = 'CORREIOS_LOGIN_FAILED',
    CORREIOS_DELIVERER_LOGGED_OFF = 'CORREIOS_DELIVERER_LOGGED_OFF',
    CORREIOS_DELIVERY_DONE = 'CORREIOS_DELIVERY_DONE',
    CORREIOS_PICKUP_DONE = 'CORREIOS_PICKUP_DONE',
    CORREIOS_NO_BOX_AVAILABLE = 'CORREIOS_NO_BOX_AVAILABLE',
    CORREIOS_NO_BOX_OF_SIZE = 'CORREIOS_NO_BOX_OF_SIZE',
    CORREIOS_BOX_BLOCKED = 'CORREIOS_BOX_BLOCKED',
    CORREIOS_BOX_UNBLOCKED = 'CORREIOS_BOX_UNBLOCKED',
    CORREIOS_CLOCK_ADJUSTED = 'CORREIOS_CLOCK_ADJUSTED',

    // Teste periódico de descarga da bateria — espelha EventType 109-111 do device.
    BATTERY_TEST_STARTED = 'BATTERY_TEST_STARTED',
    BATTERY_TEST_PASS = 'BATTERY_TEST_PASS',
    BATTERY_TEST_REPROVE = 'BATTERY_TEST_REPROVE',

    // Abertura de porta pelo comando de shell local (terminal `open-door`) —
    // espelha EventType 112 do device. Origem própria: não passa por entrega,
    // admin nem procedure. Args: { tag, opened } (opened: a porta confirmou
    // abertura).
    DOOR_OPEN_BY_TERMINAL = 'DOOR_OPEN_BY_TERMINAL',

    // Acesso ao fluxo dos Correios por credencial de administrador (blob ezvault
    // admin-correios) — espelha EventType 113-114 do device. O args carrega o
    // admin_id (UUID emitido pelo ews007).
    ADMIN_CORREIOS_LOGIN = 'ADMIN_CORREIOS_LOGIN',
    ADMIN_CORREIOS_LOGOUT = 'ADMIN_CORREIOS_LOGOUT',

    // Monitor de conectividade do device — espelha EventType 115-118. O rádio
    // WiFi dos tablets de mercado desliga sozinho e o app, como Device Owner,
    // religa; o de dados móveis não tem caminho de religamento no hardware, e
    // por isso só é observado. Não vale para o tablet do parque legado (RK312x).
    DETECTADO_WIFI_TURNED_OFF = 'DETECTADO_WIFI_TURNED_OFF',
    WIFI_TURNED_ON_BY_APP = 'WIFI_TURNED_ON_BY_APP',
    WIFI_TURN_ON_FAILED = 'WIFI_TURN_ON_FAILED',
    DETECTADO_MOBILE_DATA_DOWN = 'DETECTADO_MOBILE_DATA_DOWN',

    // Leitura de etiqueta por OCR — espelha EventType 119-120 do device. Os args
    // trazem { text, filename }: o texto que o reconhecedor entendeu e o nome da
    // foto guardada no aparelho, que e' por onde a leitura ruim se investiga.
    OCR_DECODED_LABEL = 'OCR_DECODED_LABEL',
    OCR_NOTFOUND_USER = 'OCR_NOTFOUND_USER',

    // Sessão SPP do hardware legado — espelha EventType 121-124 do device. O
    // args leva o motivo cru da FSM ("perfil SPP indisponivel no modulo",
    // "dispositivo nao pareado", erro de socket): é ele que separa módulo sem
    // energia de vínculo perdido. Sem esses eventos, uma madrugada inteira
    // reconectando chega ao suporte apenas como "o armário parou".
    BT_LINK_DOWN = 'BT_LINK_DOWN',
    BT_LINK_UP = 'BT_LINK_UP',
    BT_PAIRING_LOST = 'BT_PAIRING_LOST',
    BT_PAIRING_RESTORED = 'BT_PAIRING_RESTORED',

    // Teste do reset por ausência de link (procedure auto-reset-simulate) —
    // espelha EventType 125-129 do device. O teste provoca o corte de energia do
    // host pela controladora, e o corte mata o processo sem aviso: o TICK de um
    // minuto é o que sobrevive para contar até onde o teste chegou, e o
    // CONFIRMED só existe porque um lock em disco prova, no power-up, que houve
    // teste.
    AUTO_RESET_SIM_STARTED = 'AUTO_RESET_SIM_STARTED',
    AUTO_RESET_SIM_TICK = 'AUTO_RESET_SIM_TICK',
    AUTO_RESET_SIM_CONFIRMED = 'AUTO_RESET_SIM_CONFIRMED',
    AUTO_RESET_SIM_GUARD_FIRED = 'AUTO_RESET_SIM_GUARD_FIRED',
    AUTO_RESET_SIM_CANCELLED = 'AUTO_RESET_SIM_CANCELLED',

    // Cartão de memória do vídeo da operação — espelha EventType 130-131 do
    // device. O vídeo só grava no cartão: sem ele, com a gravação ligada, as
    // câmeras param. Um evento na falta (inclusive no boot sem cartão) e um na
    // volta; os lembretes na tela não geram evento. Args: { cameras, atBoot }
    // na falta e { cameras, missingForS } na volta.
    SDCARD_MISSING = 'SDCARD_MISSING',
    SDCARD_RESTORED = 'SDCARD_RESTORED',

    // Câmera USB do RK312x — espelha EventType 132-135 do device. Um episódio é a
    // câmera fora do ar (sem quadro) por 15 s ou mais: um evento na detecção e um
    // na volta, não um a cada tentativa. Cada corte de energia da câmera
    // (CAM_ENABLE no Sentinel, linha do BIP no legado) tem o seu. O instável sai
    // com 10 ou mais episódios em 7 dias (no máximo um por dia), para achar a
    // câmera problemática no parque. Args:
    //   FAILURE_DETECTED { kind: no_frames | open_hang | open_failed, msWithoutFrame, failures }
    //   RESET_APPLIED    { reason, attempt, attempts, pulseS, accepted, line: BIP | CAM_ENABLE }
    //   UNSTABLE         { outages, windowDays }
    //   RECOVERED        { kind, downForS, resets }
    CAMERA_FAILURE_DETECTED = 'CAMERA_FAILURE_DETECTED',
    CAMERA_RESET_APPLIED = 'CAMERA_RESET_APPLIED',
    CAMERA_UNSTABLE = 'CAMERA_UNSTABLE',
    CAMERA_RECOVERED = 'CAMERA_RECOVERED',

    // Alarme da fonte (sirene por violação das entradas SWINP1/2) — espelha
    // EventType 136-142 do device. Não há evento de violação com o alarme da
    // entrada desligado nas settings nem durante a janela de alarme desligado;
    // com a sirene inibida a violação sai com sirenInhibited. Janelas e rearme
    // vêm do comando remoto power-alarm-command. Args:
    //   VIOLATION        { input, sirenInhibited }
    //   NORMALIZED       { input }
    //   DISABLED         { minutes, until }
    //   SIREN_INHIBITED  { minutes, until }
    //   REARMED          { reason: manual | expired }
    //   SIREN_DISCONNECTED / SIREN_CONNECTED sem args
    ALARM_VIOLATION = 'ALARM_VIOLATION',
    ALARM_NORMALIZED = 'ALARM_NORMALIZED',
    ALARM_DISABLED = 'ALARM_DISABLED',
    ALARM_SIREN_INHIBITED = 'ALARM_SIREN_INHIBITED',
    ALARM_REARMED = 'ALARM_REARMED',
    ALARM_SIREN_DISCONNECTED = 'ALARM_SIREN_DISCONNECTED',
    ALARM_SIREN_CONNECTED = 'ALARM_SIREN_CONNECTED',

    // Tela congelada — espelha EventType 143 do device: o watchdog viu a tela
    // parada além do limiar e reiniciou o app (`restarted` diz se reiniciou e
    // `restartBlockedReason`, por que não). Args: { frozenMs, thresholdMs, page,
    // guiState, guiWchan, threads, uptimeMs, appVersion, memAvailableKb, rssKb,
    // loadAvg, detectedAt, restarted, restartBlockedReason, stacksFile }.
    UI_FROZEN = 'UI_FROZEN',

    // Abertura de box vazio pelo painel web — espelha EventType 144 do device.
    // Vem do procedure open-door-by-panel, depois que o operador digitou o token
    // que o gestor recebeu por WhatsApp. Não gera violação: a abertura passa
    // pelo sentinel, que segura o tamper-guard da porta. Args: { tag, opened,
    // requestId, operatorId, managerId } (requestId é a linha do ews033).
    OPEN_BY_PANEL = 'OPEN_BY_PANEL',

    // Abertura para inspeção por QR ezvault inspection-open — espelha
    // EventType 145-149 do device. Só abre box sem encomenda (o device confere
    // de novo antes de cada abertura). Todos levam { evcode, adminId } e o
    // destinatário: { userId } (usuário do ews002) ou { phone, name }.
    //   INSPECTION_OPEN_STARTED   + { requested, toOpen, skippedOccupied, unknown } (listas de tags)
    //   INSPECTION_BOX_OPENED     + { tag }
    //   INSPECTION_BOX_OPEN_ERROR + { tag }
    //   INSPECTION_BOX_CLOSED     + { tag }
    //   INSPECTION_BOX_LEFT_OPEN  + { tag }
    INSPECTION_OPEN_STARTED = 'INSPECTION_OPEN_STARTED',
    INSPECTION_BOX_OPENED = 'INSPECTION_BOX_OPENED',
    INSPECTION_BOX_OPEN_ERROR = 'INSPECTION_BOX_OPEN_ERROR',
    INSPECTION_BOX_CLOSED = 'INSPECTION_BOX_CLOSED',
    INSPECTION_BOX_LEFT_OPEN = 'INSPECTION_BOX_LEFT_OPEN',

    // Rede cabeada do tablet Rockchip 7.1 — espelha EventType 150-151 do device.
    // A ROM apaga o IPv4 da eth0 quando perde o IPv6 (ou o DHCP vence) e não se
    // recupera sozinha; o app religa o link pelo root. `hadGlobalIpv6` separa as
    // duas causas.
    //   ETHERNET_ADDRESS_LOST     { noAddressForS, hadGlobalIpv6, raBlocked }
    //   ETHERNET_RESTARTED_BY_APP { reason: no_address|ipv6_leftover, attempt,
    //                               recovered, msToAddress, ipv4, globalIpv6, error? }
    ETHERNET_ADDRESS_LOST = 'ETHERNET_ADDRESS_LOST',
    ETHERNET_RESTARTED_BY_APP = 'ETHERNET_RESTARTED_BY_APP',
}
