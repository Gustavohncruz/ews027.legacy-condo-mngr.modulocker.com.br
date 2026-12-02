import { MlswProcedureRequestInterface } from "./mlsw-procedure.interface";
import { MlswDocType } from "./mlsw-rent.interface";

/**
 * `mlsw-rent-find` — CONTRATO_MLSW §3.6. O device pergunta se o par documento +
 * senha tem encomenda ativa em **outro** Modulocker.
 *
 * A senha entra na busca de propósito: é ela que impede que digitar um
 * documento qualquer revele onde outra pessoa guardou coisas. A busca é
 * limitada ao evento do equipamento que perguntou — varredura global viraria
 * rastreamento de pessoas.
 *
 * Nada encontrado é `{ rents: [] }` com 200: não achar é resultado, não erro.
 */
export interface MlswRentFindRequestInterface extends MlswProcedureRequestInterface {
    userDoc: string;
    docType: MlswDocType;
    password: string;
}

/** Só onde a encomenda está: sem senha, sem id de reserva, sem nome de usuário */
export interface MlswRentFoundInterface {
    mlswSn: string;
    mlswName: string;
    venue: string;
    box: number;
    size: number;
    startedAt: string;
}

export interface MlswRentFindResultInterface {
    rents: MlswRentFoundInterface[];
}
