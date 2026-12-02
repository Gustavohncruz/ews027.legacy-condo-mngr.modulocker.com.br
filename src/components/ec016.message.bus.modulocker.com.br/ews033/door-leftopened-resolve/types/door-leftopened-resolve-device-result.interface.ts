export interface DoorLeftOpenedResolveDeviceItemResult {
    deliveryId: string | null;
    success: boolean;
    errorMessage?: string;
}

export type DoorLeftOpenedResolveDeviceResult = DoorLeftOpenedResolveDeviceItemResult[];
