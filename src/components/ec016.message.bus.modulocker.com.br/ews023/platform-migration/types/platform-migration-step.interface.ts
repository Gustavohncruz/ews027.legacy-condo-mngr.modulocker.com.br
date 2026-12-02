/**
 * Feedback de migracao de plataforma: servicos -> ews023 (M05).
 * Este canal e' o dos SERVICOS (bus, confiavel). O device reporta por HTTP com o
 * header modulocker-auth (D4) — nao por aqui.
 * Forma do step ja' provada no repo: { step, at, percent?, message? }.
 */
export interface PlatformMigrationStepRequestInterface {
    /** Id do item de migracao no ews023 */
    migrationItemId: string;
    step: string;
    /** Timestamp ISO-8601 do step */
    at: string;
    percent?: number;
    message?: string;
}

export interface PlatformMigrationStepResponseInterface {
    ok: boolean;
}
