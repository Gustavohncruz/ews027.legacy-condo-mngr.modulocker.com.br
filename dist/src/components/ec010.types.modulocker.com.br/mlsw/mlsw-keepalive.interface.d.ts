import { MlswIotNotifyInterface } from "./mlsw-iot-notify.interface";
export interface MlswKeepalivePayloadInterface {
    at: string;
    appVersion: string;
    androidVersion: string;
    uptimeMs: number;
}
export type MlswKeepaliveWriteRequestInterface = MlswIotNotifyInterface<MlswKeepalivePayloadInterface>;
