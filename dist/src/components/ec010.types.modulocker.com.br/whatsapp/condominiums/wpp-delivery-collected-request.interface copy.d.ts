export interface WppdeliveryCollectedReqInterface {
    to: string;
    name: string;
    location: string;
    box: string;
    date: string;
    time: string;
    deliveryId?: string;
    transactionId?: string;
}
