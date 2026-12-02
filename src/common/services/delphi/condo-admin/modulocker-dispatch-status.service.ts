import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource, EntityManager } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { ModulockerDispatchTracker } from "./modulocker-dispatch-tracker";

/**
 * O que a fila legada sabe de um aviso ao equipamento, do pedido à confirmação.
 *
 * - `never-sent`: nunca houve aviso deste tipo;
 * - `queued`: o aviso está em `MLTASKTRAY` e o serviço de fila do Delphi ainda
 *   não o expandiu em comandos;
 * - `not-dispatched`: a fila expandiu o aviso e não gerou comando para este
 *   modulocker — ele estava offline, desativado ou sem IP naquele momento;
 * - `sending`: o comando está em `MLQUEUECMD`, aguardando ou em envio;
 * - `awaiting-confirmation`: o equipamento recebeu o comando e ainda não disse
 *   que aplicou;
 * - `confirmed`: o equipamento confirmou em `MLMCMACTIONACK` o comando deste
 *   pedido, com resultado zero. É o único estado que quer dizer "aplicado";
 * - `failed`: o comando foi suspenso ou cancelado, ou o equipamento respondeu
 *   com erro.
 */
export type ModulockerDispatchState =
    | 'never-sent'
    | 'queued'
    | 'not-dispatched'
    | 'sending'
    | 'awaiting-confirmation'
    | 'confirmed'
    | 'failed';

export interface ModulockerDispatchStatus {
    idMcm: number;
    state: ModulockerDispatchState;
    requestedAt: Date | null;
    confirmedAt: Date | null;
}

/**
 * O tipo do aviso, como o Delphi os numera.
 *
 * `task` é o `TPTASK` de `MLTASKTRAY` (`TTypeCmd`, `ServiceConstants.pas:28`) e
 * `ack` é o `STMCMACTIONACK` que o equipamento devolve para aquele comando
 * (`MLSTMCMACTIONACK`).
 */
export const DispatchKind = {
    users: { task: 1, ack: 0 },
    config: { task: 2, ack: 5 },
} as const;

export type DispatchKindName = keyof typeof DispatchKind;

/** O tipo do aviso pelo `TPTASK` gravado em `MLTASKTRAY`. */
export const dispatchKindOfTask = (task: number): DispatchKindName | undefined =>
    (Object.keys(DispatchKind) as DispatchKindName[]).find((name) => DispatchKind[name].task === Number(task));

/** O comando que a fila gerou para um modulocker, com a confirmação do `tid` dele. */
interface CommandRow {
    IDMCM: number;
    STCMD: number;
    DTACK: Date | null;
    STRESULT: number | null;
}

/**
 * O pedido de envio e a leitura de onde ele está, sobre a fila do Delphi.
 *
 * Quem leva o aviso ao equipamento é o `ServerModulockerTaskQueue`: ele lê
 * `MLTASKTRAY` por `STTASK = 0` e gera um `MLQUEUECMD` por modulocker
 * **online**, ligado à tarefa por `MLQUEUECMDTASKTRAY`, com o corpo
 * `{"tid": N, "action": A}`. O equipamento puxa os dados e confirma aquele
 * `tid`: a resposta fica em `MLMCMACTIONACK`, **uma linha por comando**, com o
 * mesmo `TID`, o resultado em `STRESULT` e o momento em `DTACK`.
 *
 * É pelo `tid` que um comando encontra a própria confirmação — e não por data
 * nem pelo `IDMCM`. O fonte do Delphi neste repositório ainda descreve uma
 * linha por modulocker com `TID = IDMCM`; a base em uso tem uma por comando,
 * e é essa que vale.
 */
@Injectable()
export class ModulockerDispatchStatusService {

    /** `STTASK` de `MLSTTASKTRAY`: 0 aberto, 1 gerando, 2 gerado. */
    private static readonly TASK_OPEN = 0;
    private static readonly TASK_GENERATED = 2;

    /** `STCMD` de `MLSTQUEUECMD`. */
    private static readonly CMD_EXECUTED = 4;
    private static readonly CMD_FAILED = [3, 5, 8];

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) { }

    /**
     * Enfileira o aviso. `idUsuario` diz de quem é a novidade no aviso de
     * usuários — a fila expande para todos os modulockers dele —, e `idMcm`
     * diz qual equipamento no aviso de configuração.
     *
     * Recebe o `manager` da transação de quem chama: o aviso nasce junto com a
     * escrita que ele anuncia, ou nenhum dos dois.
     *
     * Devolve o `IDTASKTRAY`, e o registra para a requisição que acompanha o
     * envio até o modulocker ({@link ModulockerDispatchTracker}).
     */
    async enqueue(
        manager: EntityManager,
        kind: DispatchKindName,
        target: { idUsuario?: number; idMcm?: number },
        note: string,
    ): Promise<number> {

        const [inserted] = await manager.query(`
            INSERT INTO MLTASKTRAY ( TPTASK, STTASK, IDUSUARIO, IDMCM, DTTASK, OBS )
            VALUES ( @0, @1, @2, @3, GETUTCDATE(), @4 );
            SELECT CAST(SCOPE_IDENTITY() AS INT) AS ID;
        `, [
            DispatchKind[kind].task,
            ModulockerDispatchStatusService.TASK_OPEN,
            target.idUsuario ?? null,
            target.idMcm ?? null,
            note,
        ]) ?? [];

        const idTaskTray = Number(inserted?.ID);

        ModulockerDispatchTracker.record({
            idTaskTray,
            task: DispatchKind[kind].task,
            idUsuario: target.idUsuario,
            idMcm: target.idMcm,
        });

        return idTaskTray;
    }

    /**
     * Onde está o último aviso, modulocker a modulocker.
     *
     * @param where `IDUSUARIO` ou `IDMCM` da tarefa, conforme o tipo.
     * @param idMcms os equipamentos que interessam a quem perguntou.
     */
    async statusOf(
        kind: DispatchKindName,
        where: { idUsuario?: number; idMcm?: number },
        idMcms: number[],
    ): Promise<ModulockerDispatchStatus[]> {

        if (!idMcms.length) return [];

        const [task] = await this.dataSource.query(`
            SELECT TOP 1 IDTASKTRAY, STTASK, DTTASK
            FROM MLTASKTRAY WITH(NOLOCK)
            WHERE TPTASK = @0 AND ${where.idUsuario !== undefined ? 'IDUSUARIO' : 'IDMCM'} = @1
            ORDER BY IDTASKTRAY DESC
        `, [DispatchKind[kind].task, where.idUsuario ?? where.idMcm]) ?? [];

        if (!task)
            return idMcms.map((idMcm) => ({ idMcm, state: 'never-sent', requestedAt: null, confirmedAt: null }));

        return this.resolveTask(kind, task, idMcms);
    }

    /**
     * Onde está um aviso específico, pelo `IDTASKTRAY`, e não o último do
     * morador ou do modulocker: é o que a requisição gravou e acompanha.
     */
    async statusOfTask(kind: DispatchKindName, idTaskTray: number, idMcms: number[]): Promise<ModulockerDispatchStatus[]> {

        if (!idMcms.length) return [];

        const [task] = await this.dataSource.query(`
            SELECT IDTASKTRAY, STTASK, DTTASK FROM MLTASKTRAY WITH(NOLOCK) WHERE IDTASKTRAY = @0
        `, [idTaskTray]) ?? [];

        if (!task)
            return idMcms.map((idMcm) => ({ idMcm, state: 'never-sent', requestedAt: null, confirmedAt: null }));

        return this.resolveTask(kind, task, idMcms);
    }

    private async resolveTask(
        kind: DispatchKindName,
        task: { IDTASKTRAY: number; STTASK: number; DTTASK: Date },
        idMcms: number[],
    ): Promise<ModulockerDispatchStatus[]> {

        const requestedAt = new Date(task.DTTASK);

        if (Number(task.STTASK) !== ModulockerDispatchStatusService.TASK_GENERATED)
            return idMcms.map((idMcm) => ({ idMcm, state: 'queued', requestedAt, confirmedAt: null }));

        /**
         * A lista vai interpolada porque `IN (@n)` com parâmetro casa um valor
         * só. Os valores são `IDMCM` lidos da própria base por quem chama, e
         * passam por `Number.isInteger` aqui.
         */
        const mcms = idMcms.filter((id) => Number.isInteger(id)).join(', ');

        const commands: CommandRow[] = await this.dataSource.query(`
            SELECT Q.IDMCM, Q.STCMD, A.DTACK, A.STRESULT
            FROM MLQUEUECMDTASKTRAY QT WITH(NOLOCK)
                JOIN MLQUEUECMD Q WITH(NOLOCK) ON ( Q.IDQUEUECMD = QT.IDQUEUECMD )
                OUTER APPLY (
                    SELECT TOP 1 AK.DTACK, AK.STRESULT
                    FROM MLMCMACTIONACK AK WITH(NOLOCK)
                    WHERE AK.STMCMACTIONACK = @1
                        AND AK.TID = TRY_CAST(JSON_VALUE(Q.BODY, '$.tid') AS BIGINT)
                    ORDER BY AK.IDMCMACTIONACK DESC
                ) A
            WHERE QT.IDTASKTRAY = @0 AND Q.IDMCM IN ( ${mcms} )
        `, [Number(task.IDTASKTRAY), DispatchKind[kind].ack]);

        return idMcms.map((idMcm) => this.resolve(
            idMcm,
            requestedAt,
            commands.find((row) => Number(row.IDMCM) === idMcm),
        ));
    }

    private resolve(idMcm: number, requestedAt: Date, command: CommandRow | undefined): ModulockerDispatchStatus {

        const status = (state: ModulockerDispatchState, confirmedAt: Date | null = null) =>
            ({ idMcm, state, requestedAt, confirmedAt });

        if (!command) return status('not-dispatched');

        const stCmd = Number(command.STCMD);

        if (ModulockerDispatchStatusService.CMD_FAILED.includes(stCmd)) return status('failed');

        if (stCmd !== ModulockerDispatchStatusService.CMD_EXECUTED) return status('sending');

        if (command.STRESULT === null || command.STRESULT === undefined) return status('awaiting-confirmation');

        if (Number(command.STRESULT) !== 0) return status('failed');

        return command.DTACK
            ? status('confirmed', new Date(command.DTACK))
            : status('awaiting-confirmation');
    }
}
