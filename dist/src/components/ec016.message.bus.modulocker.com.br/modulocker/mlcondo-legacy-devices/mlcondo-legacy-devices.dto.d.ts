export interface IRequestLegacyDevices {
    limit: number;
    offset: number;
    installedOnly?: boolean;
}
export interface ILegacyDevicesPage {
    info: {
        total: number;
        size: number;
        offset: number;
        limit: number;
    };
    data: IMlLegacyDevice[];
}
export interface IRequestLegacyDetails {
    devices: string[];
    limit: number;
    offset: number;
}
export interface IRequestLegacyDeviceById {
    id: string;
}
export interface IMlLegacyDevice {
    id: string;
    idx: number;
    createdAt: Date;
    updatedAt: Date;
    state: number;
    mlId: number;
    mlSerialNumber: string;
    description: string;
    rabbitSynched: boolean;
    rabbitPwd: string;
    connIgnore: boolean;
    simCardLinha: string;
    simCardTechnology: string;
    carrier: string;
    lastSimCardReset: Date;
}
