import { MlswIotNotifyInterface, MlswRejectedItemInterface } from "./mlsw-iot-notify.interface";
import { MlswRentState } from "./mlsw-rent-state.enum";
import { MlswRentStepType } from "./mlsw-rent-step-type.enum";
export type MlswDocType = 'short' | 'full';
export interface MlswRentStepInterface {
    id: string;
    step: MlswRentStepType;
    at: string;
    args: Record<string, any>;
}
export interface MlswRentInterface {
    id: string;
    mlswSn: string;
    userDoc: string;
    docType: MlswDocType;
    code: string | null;
    password: string;
    state: MlswRentState;
    box: number;
    size: number;
    startedAt: string;
    finishedAt: string | null;
    steps: MlswRentStepInterface[];
}
export interface MlswRentsWritePayloadInterface {
    rents: MlswRentInterface[];
}
export type MlswRentsWriteRequestInterface = MlswIotNotifyInterface<MlswRentsWritePayloadInterface>;
export interface MlswRentsWriteResultInterface {
    accepted: string[];
    acceptedSteps: string[];
    rejected: MlswRejectedItemInterface[];
}
