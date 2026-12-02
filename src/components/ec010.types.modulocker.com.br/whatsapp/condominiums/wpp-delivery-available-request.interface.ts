export interface WppDeliveryAvailableReqInterface {
    to: string;
    name: string;
    box: string;
    /**
     * Tamanho do box (ex.: "P", "M", "G"); exibido no card como "tag - tamanho".
     * Obrigatório: a origem (DeliveryEntity.size) é `nullable: false`, e quando o
     * campo era opcional o produtor o omitia silenciosamente e o card saía sem o
     * tamanho — o compilador não acusava.
     */
    size: string;
    complements: string[];
    expiresAt: string;
    expiresAtTime: string;
    qrcodeData: string;
    password: string;
    location?: string;
    /** Observação livre exibida no card; renderiza "-" quando ausente. */
    observation?: string;
    /** Código da operação exibido no rodapé do card. */
    operationCode?: string;
    deliveryId?: string;
    transactionId?: string;
}
