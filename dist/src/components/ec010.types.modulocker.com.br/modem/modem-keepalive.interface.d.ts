import { ModemIotNotifyInterface } from "./modem-iot-notify.interface";
export interface ModemKeepalivePayloadInterface {
    agentVersion: string;
    wanUp: boolean;
    cellRaw?: string;
}
export type ModemKeepaliveWriteRequestInterface = ModemIotNotifyInterface<ModemKeepalivePayloadInterface>;
