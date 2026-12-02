import { DeviceEventEnum } from "./device-events-type";

export interface DeviceEventInterface {

    event: DeviceEventEnum | string;
    args: any;
}