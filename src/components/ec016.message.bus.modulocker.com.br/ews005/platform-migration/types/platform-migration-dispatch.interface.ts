/**
 * Disparo do comando de migracao de plataforma: ews023 -> ews005 (M04 -> M07).
 * O ews005 so' repassa o payload ao tablet legado pelo canal MUP
 * (LegacyActionCode.UpdateToNewPlataform — grafia congelada, casa por string).
 */
export interface PlatformMigrationDispatchRequestInterface {
    /** Serial do device alvo (hexadecimal de 14) — ENDERECO do comando (routing key do MUP) */
    serialNumber: string;
    /**
     * Serial que o tablet passa a usar depois de migrar (modo `newSerial` do ews023).
     *
     * Ausente = o device mantem o proprio serial, que e' o comportamento historico:
     * o app legado grava em `MODULOCKER_SERIAL_NUMBER` do `.conf` do evo o serial
     * que le' de si mesmo. Quando vem preenchido, e' ESTE valor que vai ao `.conf`,
     * e o aparelho sobe falando como outro device — as credenciais de broker do
     * payload ja' sao as desse serial.
     *
     * Nao substitui `serialNumber`: o comando continua enderecado ao tablet legado.
     */
    targetSerialNumber?: string;
    /** Id do item de migracao no ews023 — vai ao .conf do evo como MIGRATION_ITEM_ID (gatilho da orquestracao, D7) */
    migrationItemId: string;
    /** Token por item gerado pelo ews023 (D2) — autentica o device de volta no ews023 (header modulocker-auth) */
    modulockerAuth: string;
    /** Artefato do evo a instalar */
    apk: {
        url: string;
        signUrl: string;
    };
    /**
     * URL base do ews023, para o device postar step e backup (`/v1/platform-migration-feedback/...`).
     *
     * Sem isto o device precisa DERIVAR a base do `apk.url` — o que so' funciona
     * enquanto o artefato for servido pelo proprio ews023; no dia em que virar URL
     * assinada de bucket, a derivacao aponta para o lugar errado e todo o feedback
     * da migracao se perde. Opcional so' por compatibilidade com quem ja' deriva.
     */
    feedbackBaseUrl?: string;
    /** Credenciais de broker do device (origem: ews008, item "credenciais" de M17) */
    broker: {
        user: string;
        password: string;
        url: string;
        port: number;
    };
}

export interface PlatformMigrationDispatchResponseInterface {
    ok: boolean;
    message?: string;
}
