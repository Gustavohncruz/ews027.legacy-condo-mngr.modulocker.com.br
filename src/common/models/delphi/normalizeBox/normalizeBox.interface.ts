export interface NormalizeBoxesInput {
    /**
     * Lista de tags (números das portas/boxes) a normalizar.
     * Quando omitida ou vazia, normaliza todos os boxes válidos do modulocker (TAG <> 255).
     */
    boxes?: number[];
}

export interface NormalizeBoxesResult {
    idMcm: number;
    normalizedBoxes: number[];
    closedTransactions: number[];
}