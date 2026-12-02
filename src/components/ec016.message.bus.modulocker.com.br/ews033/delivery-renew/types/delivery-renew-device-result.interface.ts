export interface DeliveryRenewDeviceItemResult {
    deliveryId: string | null;
    success: boolean;
    errorMessage?: string;
}

export type DeliveryRenewDeviceResult = DeliveryRenewDeviceItemResult[];
