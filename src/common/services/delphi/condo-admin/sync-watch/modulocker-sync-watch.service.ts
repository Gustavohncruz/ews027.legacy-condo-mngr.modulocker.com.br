import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { SyncableHelper } from "src/components/ec020.syncable.modulocker.com.br/helper/syncable.helper";
import { ModulockerDispatchStatusService, dispatchKindOfTask } from "../modulocker-dispatch-status.service";
import { TrackedDispatch } from "../modulocker-dispatch-tracker";
import { FINAL_STATES, ModulockerSyncOutcome, WatchedModulocker } from "./modulocker-sync-watch.notification";

export const MODULOCKER_SYNC_WATCH_SERVICE = 'modulocker-sync-watch';

export interface ModulockerSyncWatch {
    id: string;
    requesterUserId: string;
    /** `undefined` é o backoffice, sem escopo. */
    scopeCondoIds?: string[];
    label: string;
    dispatches: TrackedDispatch[];
    outcome: ModulockerSyncOutcome | 'empty' | null;
}

interface ModulockerRow {
    IDMCM: number;
    SNMCM: string;
    DSMCM: string;
    uuidInstall: string;
}

/**
 * O acompanhamento de uma operação até o modulocker confirmar, em
 * `tbl_903_modulocker_sync_watch`, e a leitura de onde cada aviso está.
 */
@Injectable()
export class ModulockerSyncWatchService {

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly dispatch: ModulockerDispatchStatusService,
        private readonly syncables: SyncableHelper,
    ) { }

    async start(watch: Omit<ModulockerSyncWatch, 'id' | 'outcome'>): Promise<string> {

        const [row] = await this.dataSource.query(`
            DECLARE @created TABLE ( id UNIQUEIDENTIFIER );
            INSERT INTO tbl_903_modulocker_sync_watch ( requesterUserId, scopeCondoIds, label, dispatches )
            OUTPUT INSERTED.id INTO @created
            VALUES ( @0, @1, @2, @3 );
            SELECT LOWER(CONVERT(VARCHAR(36), id)) id FROM @created;
        `, [
            watch.requesterUserId,
            watch.scopeCondoIds ? JSON.stringify(watch.scopeCondoIds) : null,
            watch.label.slice(0, 300),
            JSON.stringify(watch.dispatches),
        ]) ?? [];

        await this.syncables.creator(row.id, MODULOCKER_SYNC_WATCH_SERVICE);

        return row.id;
    }

    async load(id: string): Promise<ModulockerSyncWatch | null> {

        const [row] = await this.dataSource.query(`
            SELECT LOWER(CONVERT(VARCHAR(36), id)) id, requesterUserId, scopeCondoIds, label, dispatches, outcome
            FROM tbl_903_modulocker_sync_watch WHERE id = TRY_CONVERT(UNIQUEIDENTIFIER, @0)
        `, [id]) ?? [];

        if (!row) return null;

        return {
            id: row.id,
            requesterUserId: row.requesterUserId,
            scopeCondoIds: row.scopeCondoIds ? JSON.parse(row.scopeCondoIds) : undefined,
            label: row.label,
            dispatches: JSON.parse(row.dispatches),
            outcome: row.outcome ?? null,
        };
    }

    async finish(id: string, outcome: ModulockerSyncOutcome | 'empty', modulockers: WatchedModulocker[]): Promise<void> {

        await this.dataSource.query(`
            UPDATE tbl_903_modulocker_sync_watch
            SET outcome = @1, detail = @2, finishedAt = SYSDATETIMEOFFSET()
            WHERE id = TRY_CONVERT(UNIQUEIDENTIFIER, @0)
        `, [id, outcome, JSON.stringify(modulockers)]);
    }

    /**
     * Cada modulocker que a operação devia alcançar e onde ela está nele.
     *
     * Um modulocker que recebeu mais de um aviso fica com o pior estado: o que
     * ainda anda vence o que acabou, e entre os que acabaram a falha vence a
     * confirmação.
     */
    async evaluate(watch: ModulockerSyncWatch): Promise<WatchedModulocker[]> {

        const byMcm = new Map<number, WatchedModulocker>();

        for (const dispatch of watch.dispatches) {

            const kind = dispatchKindOfTask(dispatch.task);

            if (!kind) continue;

            const modulockers = (await this.expectedModulockers(dispatch))
                .filter((row) => !watch.scopeCondoIds || watch.scopeCondoIds.includes(row.uuidInstall));

            const states = await this.dispatch.statusOfTask(kind, dispatch.idTaskTray, modulockers.map((row) => Number(row.IDMCM)));

            for (const status of states) {

                const row = modulockers.find((item) => Number(item.IDMCM) === status.idMcm);
                const current = byMcm.get(status.idMcm);

                if (!current || ModulockerSyncWatchService.rank(status.state) > ModulockerSyncWatchService.rank(current.state))
                    byMcm.set(status.idMcm, {
                        idMcm: status.idMcm,
                        name: row.DSMCM ? `${row.SNMCM} (${row.DSMCM})` : row.SNMCM,
                        state: status.state,
                    });
            }
        }

        return [...byMcm.values()];
    }

    private static rank(state: WatchedModulocker['state']): number {

        if (!FINAL_STATES.includes(state)) return 3;

        return state === 'confirmed' ? 0 : state === 'not-dispatched' ? 1 : 2;
    }

    /**
     * Os modulockers que o aviso devia alcançar, ativos. O aviso de um
     * modulocker é dele; o de usuário vai, como no `SQL_SELECT_MCM_USUARIO` do
     * Delphi (`ThreadTask.pas:77`), aos modulockers em que o morador tem vínculo
     * de grupo, removido há até 24 horas inclusive. Os que estiverem offline ou
     * sem IP o Delphi não alcança: são o `not-dispatched`.
     */
    private async expectedModulockers(dispatch: TrackedDispatch): Promise<ModulockerRow[]> {

        if (dispatch.idMcm)
            return this.dataSource.query(`
                SELECT M.IDMCM, M.SNMCM, M.DSMCM, LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) uuidInstall
                FROM MLMCM M WITH(NOLOCK)
                    JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = M.IDINSTALL )
                WHERE M.IDMCM = @0 AND ISNULL(M.STMCM, 0) = 0
            `, [dispatch.idMcm]);

        return this.dataSource.query(`
            SELECT DISTINCT M.IDMCM, M.SNMCM, M.DSMCM, LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) uuidInstall
            FROM MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK)
                JOIN MLGRUPOUSUARIO G WITH(NOLOCK) ON ( G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDUNIDADELOGICA = G.IDUNIDADELOGICA )
                JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMODULE = UL.IDMODULE )
                JOIN MLMCM M WITH(NOLOCK) ON ( M.IDMCM = MD.IDMCM )
                JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = M.IDINSTALL )
            WHERE GU.IDUSUARIO = @0 AND ISNULL(M.STMCM, 0) = 0
                AND DATEDIFF(HOUR, ISNULL(GU.DHDELETE, GETUTCDATE()), GETUTCDATE()) <= 24
                AND EXISTS ( SELECT 1 FROM MLUSUARIO_MLENDERECO UE WITH(NOLOCK) WHERE UE.IDUSUARIO = GU.IDUSUARIO )
        `, [dispatch.idUsuario ?? 0]);
    }
}
