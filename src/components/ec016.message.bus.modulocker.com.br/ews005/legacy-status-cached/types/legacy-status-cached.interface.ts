/**
 * O ultimo status lido de cada Modulocker Condo LEGADO, direto do cache do
 * ews005: ews027 -> ews005.
 *
 * E' a resposta crua do comando 0 (`command/v1`), a mesma que o ews005 guarda
 * em `status-cached:<serial>` a cada leitura — a do polling de hora em hora do
 * ews026 ou a de quem pediu o status. As portas estao em
 * `status.results.bridges[].boxes[]`, com `tag` e `status`.
 *
 * **Nao vai ao equipamento.** O `ml-legacy-status` refaz a leitura quando o
 * cache tem mais de 60 s; este devolve o que houver, com a hora da leitura.
 */
export interface LegacyStatusCachedRequestInterface {
    /** Seriais dos equipamentos legados, como estao em tbl_ml_legacy */
    serialNumbers: string[];
}

export interface LegacyStatusCachedItemInterface {
    serialNumber: string;
    /** Quando o ews005 leu este status do equipamento; `null` sem cache. */
    at: string | null;
    /** A resposta do comando 0 como o ews005 a guardou; `null` sem cache. */
    status: Record<string, any> | null;
}
