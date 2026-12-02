/**
 * FASE 2 — importacao de encomendas legadas: ews023 -> ews006 (M18).
 * Contrato declarado na M01 para o programa nascer completo; NENHUM consumo na
 * Fase 1. A forma do item sera' detalhada no planejamento da Fase 2 (M13/M18) —
 * o envelope do lote e a resposta AGREGADA (D10) sao o contrato estavel.
 */
export interface LegacyDeliveryImportItemInterface {
    /** Identificador da encomenda no banco legado do tablet */
    legacyId: string;
    /** Linha legada integra — mapeamento de colunas definido na Fase 2 */
    payload: { [key: string]: string | number | boolean | null };
}

export interface LegacyDeliveryImportRequestInterface {
    serialNumber: string;
    migrationItemId: string;
    batch: LegacyDeliveryImportItemInterface[];
}

/**
 * Resposta agregada por lote (D10): contadores + lista de falhas.
 * NUNCA um step por encomenda — o corte de 200 da trilha estoura em condominio grande.
 */
export interface LegacyDeliveryImportResponseInterface {
    imported: number;
    failed: number;
    failures: { legacyId: string; reason: string }[];
}
