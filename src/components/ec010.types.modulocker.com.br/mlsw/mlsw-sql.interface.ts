import { MlswProcedureRequestInterface } from "./mlsw-procedure.interface";

/**
 * `mlsw-sql-exec` — SQL no banco local do equipamento, mesmo contrato do
 * `exec-sql` do condo-evo (`services/device-procedures/exec-sql`).
 */
export interface MlswSqlExecRequestInterface extends MlswProcedureRequestInterface {
    /** string não vazia; o hook `.tables` lista as tabelas */
    query: string;
    /** true devolve `raw` (tabela em texto) no lugar de `rows` */
    textMode?: boolean;
}

export interface MlswSqlExecResultInterface {
    count: number;
    /** presente quando `textMode` é falso; todo valor vem como string */
    rows?: Record<string, string>[];
    /** presente quando `textMode` é verdadeiro */
    raw?: string;
}
