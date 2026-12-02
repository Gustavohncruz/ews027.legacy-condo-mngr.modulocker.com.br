export interface WppDeliveryAvailableReqInterface {
    to: string;
    name: string;
    box: string;
    size: string;
    complements: string[];
    expiresAt: string;
    expiresAtTime: string;
    qrcodeData: string;
    password: string;
    location?: string;
    observation?: string;
    operationCode?: string;
    deliveryId?: string;
    transactionId?: string;
}
