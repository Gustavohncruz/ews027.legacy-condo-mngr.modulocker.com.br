import { MlswProcedureRequestInterface } from "./mlsw-procedure.interface";

/**
 * `mlsw-rent-cancel` — CONTRATO_MLSW §2.12. Encerra a reserva e libera o box.
 *
 * A chave é o `rent.id` que o get status devolve em `box.rent.id`. A porta não é
 * aberta: cancelar encerra o registro, não devolve o conteúdo. Reserva
 * inexistente ou já encerrada responde 404.
 */
export interface MlswRentCancelRequestInterface extends MlswProcedureRequestInterface {
    rent: string;
    /** Texto livre; vai para o `reason` do step `finished_by_server` */
    reason?: string;
}

export interface MlswRentCancelResultInterface {
    rent: string;
    tag: number;
    finishedAt: string;
}
