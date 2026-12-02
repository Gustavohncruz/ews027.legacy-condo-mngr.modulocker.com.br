export interface LegacyDeliveryRow {
    idTransacao: number;
    uuidTransacao: string | null;
    uuidInstall: string | null;
    condoDescription: string | null;
    idMcm: number | null;
    uuidMcm?: string | null;
    snMcm: string | null;
    mcmDescription: string | null;
    tag: number | null;
    boxSize: string | null;
    recipientName: string | null;
    recipientPhone: string | null;
    unitText: string | null;
    state: number | null;
    createdAt: Date | null;
    closedAt: Date | null;
    pickedAt: Date | null;
    collectedAt: Date | null;
    canceledAt: Date | null;
    lastEventAt: Date | null;
    expiresAt: Date | null;
    stateChangedAt: Date | null;
    deliveryMode: number | null;
    carrier: number | null;
    obs: string | null;
}
export interface LegacyDeliveryStepRow {
    idLogTransacao: number;
    idStTransacao: number;
    nome: string | null;
    dhLogTransacao: Date | null;
    obs: string | null;
}
export interface LegacyDeliveryRenewalRow {
    stCmd: number | null;
    attempts: number | null;
    requestedAt: Date | null;
    finishedAt: Date | null;
    responseCode: number | null;
    responseMessage: string | null;
}
export declare class LegacyDeliveryViewAssembler {
    buildListItemView(row: LegacyDeliveryRow): Record<string, unknown>;
    buildDetailView(row: LegacyDeliveryRow, steps: LegacyDeliveryStepRow[], renewal?: LegacyDeliveryRenewalRow | null): Record<string, unknown>;
    private buildRenewalView;
}
