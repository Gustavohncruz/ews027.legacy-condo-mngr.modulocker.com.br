import { MlswIotNotifyInterface } from "./mlsw-iot-notify.interface";
export interface MlswReportDriverInterface {
    slot: number;
    tag: number;
    enrolled: boolean;
    online: boolean;
    size: number;
    tampered: boolean;
}
export interface MlswReportBridgeInterface {
    address: number;
    enrolled: boolean;
    online: boolean;
    isHdmi: boolean;
    drivers: MlswReportDriverInterface[];
}
export interface MlswModulesReportPayloadInterface {
    at: string;
    configVersion: number;
    bridges: MlswReportBridgeInterface[];
}
export type MlswModulesReportRequestInterface = MlswIotNotifyInterface<MlswModulesReportPayloadInterface>;
