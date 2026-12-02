"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var ModulockerSyncWatchService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ModulockerSyncWatchService = exports.MODULOCKER_SYNC_WATCH_SERVICE = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../../constants/database-con-names");
const syncable_helper_1 = require("../../../../../components/ec020.syncable.modulocker.com.br/helper/syncable.helper");
const modulocker_dispatch_status_service_1 = require("../modulocker-dispatch-status.service");
const modulocker_sync_watch_notification_1 = require("./modulocker-sync-watch.notification");
exports.MODULOCKER_SYNC_WATCH_SERVICE = 'modulocker-sync-watch';
let ModulockerSyncWatchService = ModulockerSyncWatchService_1 = class ModulockerSyncWatchService {
    constructor(dataSource, dispatch, syncables) {
        this.dataSource = dataSource;
        this.dispatch = dispatch;
        this.syncables = syncables;
    }
    async start(watch) {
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
        await this.syncables.creator(row.id, exports.MODULOCKER_SYNC_WATCH_SERVICE);
        return row.id;
    }
    async load(id) {
        const [row] = await this.dataSource.query(`
            SELECT LOWER(CONVERT(VARCHAR(36), id)) id, requesterUserId, scopeCondoIds, label, dispatches, outcome
            FROM tbl_903_modulocker_sync_watch WHERE id = TRY_CONVERT(UNIQUEIDENTIFIER, @0)
        `, [id]) ?? [];
        if (!row)
            return null;
        return {
            id: row.id,
            requesterUserId: row.requesterUserId,
            scopeCondoIds: row.scopeCondoIds ? JSON.parse(row.scopeCondoIds) : undefined,
            label: row.label,
            dispatches: JSON.parse(row.dispatches),
            outcome: row.outcome ?? null,
        };
    }
    async finish(id, outcome, modulockers) {
        await this.dataSource.query(`
            UPDATE tbl_903_modulocker_sync_watch
            SET outcome = @1, detail = @2, finishedAt = SYSDATETIMEOFFSET()
            WHERE id = TRY_CONVERT(UNIQUEIDENTIFIER, @0)
        `, [id, outcome, JSON.stringify(modulockers)]);
    }
    async evaluate(watch) {
        const byMcm = new Map();
        for (const dispatch of watch.dispatches) {
            const kind = (0, modulocker_dispatch_status_service_1.dispatchKindOfTask)(dispatch.task);
            if (!kind)
                continue;
            const modulockers = (await this.expectedModulockers(dispatch))
                .filter((row) => !watch.scopeCondoIds || watch.scopeCondoIds.includes(row.uuidInstall));
            const states = await this.dispatch.statusOfTask(kind, dispatch.idTaskTray, modulockers.map((row) => Number(row.IDMCM)));
            for (const status of states) {
                const row = modulockers.find((item) => Number(item.IDMCM) === status.idMcm);
                const current = byMcm.get(status.idMcm);
                if (!current || ModulockerSyncWatchService_1.rank(status.state) > ModulockerSyncWatchService_1.rank(current.state))
                    byMcm.set(status.idMcm, {
                        idMcm: status.idMcm,
                        name: row.DSMCM ? `${row.SNMCM} (${row.DSMCM})` : row.SNMCM,
                        state: status.state,
                    });
            }
        }
        return [...byMcm.values()];
    }
    static rank(state) {
        if (!modulocker_sync_watch_notification_1.FINAL_STATES.includes(state))
            return 3;
        return state === 'confirmed' ? 0 : state === 'not-dispatched' ? 1 : 2;
    }
    async expectedModulockers(dispatch) {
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
};
exports.ModulockerSyncWatchService = ModulockerSyncWatchService;
exports.ModulockerSyncWatchService = ModulockerSyncWatchService = ModulockerSyncWatchService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        modulocker_dispatch_status_service_1.ModulockerDispatchStatusService,
        syncable_helper_1.SyncableHelper])
], ModulockerSyncWatchService);
//# sourceMappingURL=modulocker-sync-watch.service.js.map