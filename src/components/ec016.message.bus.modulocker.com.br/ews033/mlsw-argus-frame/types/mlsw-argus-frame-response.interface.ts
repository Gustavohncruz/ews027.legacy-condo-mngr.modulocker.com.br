import { MessageBusResponse } from "../../../message-bus-response.interface";
import { MlswArgusFrameReadResultInterface } from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-argus.interface";

/**
 * O `payload.frame` vem `null` quando não há frame recente — isso é resultado
 * normal (painel recém-ligado, TTL vencido), e não erro. Erro de barramento vem
 * como `code: Error`, e é o que distingue "sem imagem" de "não consegui falar
 * com o ews033".
 */
export interface MlswArgusFrameReadResponse extends MessageBusResponse {
    payload?: MlswArgusFrameReadResultInterface;
}
