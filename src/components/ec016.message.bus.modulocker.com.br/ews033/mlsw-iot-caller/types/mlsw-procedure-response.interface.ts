import { MessageBusResponse } from "../../../message-bus-response.interface";
import { MlswResetResultInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-procedure.interface";
import { MlswStatusResultInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-status.interface";
import { MlswSettingsReadResultInterface, MlswSettingsWriteResultInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-settings.interface";
import { MlswShellExecResultInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-shell.interface";
import { MlswSqlExecResultInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-sql.interface";
import { MlswArgusControlResultInterface, MlswArgusInputResultInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-argus.interface";
import { MlswModulesWriteResultInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-modules.interface";
import { MlswOtaUpdateResultInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-ota-update.interface";

/**
 * Respostas dos device-procedures do MLSW.
 *
 * O `code` é o do barramento, não o do procedure: é ele que permite ao ews008
 * distinguir equipamento fora do ar (NotFound) de comando que falhou no device
 * (BadRequest), que é o que o Painel de Controle precisa mostrar. O `payload`
 * é a resposta do device, íntegra.
 */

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

/**
 * `mlsw-ota-update`. Aqui o código do barramento carrega mais informação que
 * nos demais: `Created` é ordem nova aceita pelo equipamento, e `Ok` é o
 * equipamento dizendo que já tinha aquele artefato. O executor de campanha do
 * ews023 decide entre "notificado, aguardando a trilha" e "já aplicado" a
 * partir dessa diferença, então achatar as duas em `Ok` faria um alvo ser dado
 * como concluído sem nunca ter reportado etapa nenhuma.
 */
export interface MlswOtaUpdateResponse extends MessageBusResponse {
    payload?: MlswOtaUpdateResultInterface;
}
