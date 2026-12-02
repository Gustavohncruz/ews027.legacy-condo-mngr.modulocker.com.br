import { MlswEventType } from "./mlsw-event-type.enum";
import { MlswIotNotifyInterface, MlswRejectedItemInterface } from "./mlsw-iot-notify.interface";
export interface MlswEventInterface {
    id: string;
    type: MlswEventType;
    at: string;
    args: Record<string, any>;
}
export interface MlswEventsWritePayloadInterface {
    events: MlswEventInterface[];
}
export type MlswEventsWriteRequestInterface = MlswIotNotifyInterface<MlswEventsWritePayloadInterface>;
export interface MlswEventsWriteResultInterface {
    accepted: string[];
    rejected: MlswRejectedItemInterface[];
}
