export declare enum MlDeviceEvent {
    PowerUp = 0,
    AppReset = 1,
    SystemReboot = 2
}
export interface IMlDeviceEvent {
    event: MlDeviceEvent;
    ocurredAt: Date;
    serialNumber: string;
    args: any;
}
