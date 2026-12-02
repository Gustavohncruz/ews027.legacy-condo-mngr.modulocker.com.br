import { ClientProxy } from "@nestjs/microservices";
import { AtrioCallActionInterface } from "src/components/ec010.types.modulocker.com.br/atrio/call-action/call-action.interface";
import { ActionResponseInterface } from "src/components/ec010.types.modulocker.com.br/atrio/atrio-response/atrio-response.interface";
import { AtrioExecShellRequestInterface, AtrioExecShellResponseInterface, AtrioExecSqlRequestInterface, AtrioExecSqlResponseInterface } from "./types/atrio-exec.interface";
export declare class BusAtrioActionService {
    private readonly client;
    constructor(client: ClientProxy);
    updateApk(data: AtrioCallActionInterface): Promise<ActionResponseInterface>;
    execShell(data: AtrioExecShellRequestInterface): Promise<AtrioExecShellResponseInterface>;
    execSql(data: AtrioExecSqlRequestInterface): Promise<AtrioExecSqlResponseInterface>;
}
