export interface NormalizeBoxesInput {
    boxes?: number[];
}
export interface NormalizeBoxesResult {
    idMcm: number;
    normalizedBoxes: number[];
    closedTransactions: number[];
}
