export interface DeliveryRenewItem {
    deliveryId: string;
    intervalMin: number;
}

export interface DeliveryRenewRequestInterface {
    serialNumber: string;
    deliveries: DeliveryRenewItem[];
}
