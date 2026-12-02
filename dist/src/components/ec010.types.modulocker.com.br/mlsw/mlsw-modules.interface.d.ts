import { MlswProcedureRequestInterface } from "./mlsw-procedure.interface";
import { MlswIotNotifyInterface } from "./mlsw-iot-notify.interface";
export interface MlswModulesReadPayloadInterface {
    serialNumber: string;
    currentVersion: number;
}
export type MlswModulesReadRequestInterface = MlswIotNotifyInterface<MlswModulesReadPayloadInterface>;
export interface MlswModuleBoxInterface {
    tag: number;
    slot: number;
    size: number;
}
export interface MlswModuleInterface {
    index: number;
    bridge: number;
    template: string;
    boxes: MlswModuleBoxInterface[];
}
export interface MlswModulesReadResultInterface {
    version: number;
    modules: MlswModuleInterface[];
}
export interface MlswModulesWriteRequestInterface extends MlswProcedureRequestInterface {
    version: number;
    modules: MlswModuleInterface[];
}
export interface MlswModulesWriteResultInterface {
    boxes: number;
}
