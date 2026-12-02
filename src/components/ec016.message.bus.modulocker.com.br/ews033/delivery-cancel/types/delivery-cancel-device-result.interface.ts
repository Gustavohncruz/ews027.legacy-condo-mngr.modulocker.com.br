export interface DeliveryCancelDeviceItemResult {
    deliveryId: string | null;
    success: boolean;
    errorMessage?: string;
}

export type DeliveryCancelDeviceResult = DeliveryCancelDeviceItemResult[];
