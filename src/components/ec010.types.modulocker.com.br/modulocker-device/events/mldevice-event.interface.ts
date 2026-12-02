export enum MlDeviceEvent {
    PowerUp,
    AppReset,
    SystemReboot,    
}

export interface IMlDeviceEvent {
    event: MlDeviceEvent;
    ocurredAt: Date;
    serialNumber: string;
    args: any;
}