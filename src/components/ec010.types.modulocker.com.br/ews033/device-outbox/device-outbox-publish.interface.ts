import { DeviceOutboxCommand } from "./device-outbox-command.enum";

export interface DeviceOutboxPayloadInterface {
    id: string;
    command: DeviceOutboxCommand;
    payload: any;
}

export interface DeviceOutboxPublishInterface {
    serialNumber: string;
    entity: string;
    payloads: DeviceOutboxPayloadInterface[];
}
