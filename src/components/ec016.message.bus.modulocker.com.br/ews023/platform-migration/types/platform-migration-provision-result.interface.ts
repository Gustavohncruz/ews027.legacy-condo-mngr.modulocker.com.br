/**
 * Resultado do provisionamento de hardware: ews008 -> ews023 (M17 -> M05).
 * Sucesso ou falha SEMPRE com stack em caso de erro — e' o insumo de diagnostico
 * remoto de um tablet em migracao.
 */
export interface PlatformMigrationProvisionResultRequestInterface {
    /** Id do item de migracao no ews023 */
    migrationItemId: string;
    serialNumber: string;
    success: boolean;
    message?: string;
    errorStack?: string;
}

export interface PlatformMigrationProvisionResultResponseInterface {
    ok: boolean;
}
