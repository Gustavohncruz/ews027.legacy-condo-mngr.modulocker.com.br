import { MlswProcedureRequestInterface } from "./mlsw-procedure.interface";
export interface MlswArgusFramePayloadInterface {
    format: string;
    w: number;
    h: number;
    seq: number;
    image: string;
}
export interface MlswArgusFrameInterface extends MlswArgusFramePayloadInterface {
    receivedAt: number;
}
export interface MlswArgusFrameReadRequestInterface extends MlswProcedureRequestInterface {
}
export interface MlswArgusFrameReadResultInterface {
    frame: MlswArgusFrameInterface | null;
}
export interface MlswArgusControlRequestInterface extends MlswProcedureRequestInterface {
    enabled: boolean;
}
export interface MlswArgusControlResultInterface {
    enabled: boolean;
}
export interface MlswArgusInputRequestInterface extends MlswProcedureRequestInterface {
    x: number;
    y: number;
}
export interface MlswArgusInputResultInterface {
    injected: boolean;
}
