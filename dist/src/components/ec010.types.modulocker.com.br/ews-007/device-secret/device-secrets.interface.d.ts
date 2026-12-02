export interface IDeviceSecrets {
    serialNumber: string;
    aesKey: string;
    hashKey: string;
    hashSalt: string;
    modulockerId: string;
    extraSettings: any;
    synched: boolean;
    requestedByDevice: boolean;
}
