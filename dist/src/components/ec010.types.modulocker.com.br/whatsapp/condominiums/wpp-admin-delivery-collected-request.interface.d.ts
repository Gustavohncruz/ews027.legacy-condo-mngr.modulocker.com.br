export interface WppAdminDeliveryCollectedReqInterface {
    to: string;
    name: string;
    modulockerName: string;
    condoName: string;
    unitKinds: string[];
    boxTag: number;
    date: string;
    time: string;
    observation?: string;
    deliveryId?: string;
    transactionId?: string;
}
