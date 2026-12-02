/**
 * Base das requisições de device-procedure do MLSW (servidor -> device),
 * CONTRATO_MLSW §2. O ews008 pede ao ews033 pelo ec016; o ews033 publica em
 * `atrio/{serialNumber}/procedure`.
 */
export interface MlswProcedureRequestInterface {
    serialNumber: string;
}

/**
 * Resposta do `mlsw-reset-app` e do `mlsw-reset-android` (§2.2, §2.3).
 * O device responde 202 Accepted e só então reinicia.
 */
export interface MlswResetResultInterface {
    scheduled: boolean;
}
