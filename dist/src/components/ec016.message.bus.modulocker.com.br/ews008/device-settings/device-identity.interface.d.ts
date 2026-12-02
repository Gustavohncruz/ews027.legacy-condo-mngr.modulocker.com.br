export interface DeviceIdentityResponse {
    id: string;
    serialNumber: string;
    description: string | null;
    state: number;
    activated: boolean;
    mlGroupId: string | null;
}
