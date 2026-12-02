import { MessageBusResponse } from "../../../message-bus-response.interface";
import { MlswResetResultInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-procedure.interface";
import { MlswStatusResultInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-status.interface";
import { MlswSettingsReadResultInterface, MlswSettingsWriteResultInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-settings.interface";
import { MlswShellExecResultInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-shell.interface";
import { MlswSqlExecResultInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-sql.interface";
import { MlswArgusControlResultInterface, MlswArgusInputResultInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-argus.interface";
import { MlswModulesWriteResultInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-modules.interface";
import { MlswOtaUpdateResultInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-ota-update.interface";
export interface MlswStatusReadResponse extends MessageBusResponse {
    payload?: MlswStatusResultInterface;
}
export interface MlswResetResponse extends MessageBusResponse {
    payload?: MlswResetResultInterface;
}
export interface MlswSettingsReadResponse extends MessageBusResponse {
    payload?: MlswSettingsReadResultInterface;
}
export interface MlswSettingsWriteResponse extends MessageBusResponse {
    payload?: MlswSettingsWriteResultInterface;
}
export interface MlswShellExecResponse extends MessageBusResponse {
    payload?: MlswShellExecResultInterface;
}
export interface MlswSqlExecResponse extends MessageBusResponse {
    payload?: MlswSqlExecResultInterface;
}
export interface MlswArgusControlResponse extends MessageBusResponse {
    payload?: MlswArgusControlResultInterface;
}
export interface MlswArgusInputResponse extends MessageBusResponse {
    payload?: MlswArgusInputResultInterface;
}
export interface MlswModulesWriteResponse extends MessageBusResponse {
    payload?: MlswModulesWriteResultInterface;
}
export interface MlswOtaUpdateResponse extends MessageBusResponse {
    payload?: MlswOtaUpdateResultInterface;
}
