export interface NotifyOtaRequestInterface {
    serialNumber: string;
    /**
     * Lote de atualizacao (campanha) que originou a ordem. Vai ate' o device e
     * volta em cada etapa da trilha (OtaStepRequestInterface.idBatchUpdate) —
     * e' o que amarra o progresso ao lote certo quando ha' mais de uma campanha
     * para o mesmo serial.
     *
     * Ausente na notificacao avulsa (fora de lote): sem lote nao ha' trilha para
     * amarrar, e as etapas que o device reportar sao recusadas pelo ews023.
     */
    idBatchUpdate?: string;
    url: string;
    filename: string;
    scheduledAt?: number;
    headers?: Record<string, string>;
    version?: string;
}
