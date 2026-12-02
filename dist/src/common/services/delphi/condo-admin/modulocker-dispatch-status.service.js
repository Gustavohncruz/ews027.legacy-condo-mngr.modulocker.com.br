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
var ModulockerDispatchStatusService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ModulockerDispatchStatusService = exports.dispatchKindOfTask = exports.DispatchKind = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const modulocker_dispatch_tracker_1 = require("./modulocker-dispatch-tracker");
exports.DispatchKind = {
    users: { task: 1, ack: 0 },
    config: { task: 2, ack: 5 },
};
const dispatchKindOfTask = (task) => Object.keys(exports.DispatchKind).find((name) => exports.DispatchKind[name].task === Number(task));
exports.dispatchKindOfTask = dispatchKindOfTask;
let ModulockerDispatchStatusService = ModulockerDispatchStatusService_1 = class ModulockerDispatchStatusService {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async enqueue(manager, kind, target, note) {
        const [inserted] = await manager.query(`
            INSERT INTO MLTASKTRAY ( TPTASK, STTASK, IDUSUARIO, IDMCM, DTTASK, OBS )
            VALUES ( @0, @1, @2, @3, GETUTCDATE(), @4 );
            SELECT CAST(SCOPE_IDENTITY() AS INT) AS ID;
        `, [
            exports.DispatchKind[kind].task,
            ModulockerDispatchStatusService_1.TASK_OPEN,
            target.idUsuario ?? null,
            target.idMcm ?? null,
            note,
        ]) ?? [];
        const idTaskTray = Number(inserted?.ID);
        modulocker_dispatch_tracker_1.ModulockerDispatchTracker.record({
            idTaskTray,
            task: exports.DispatchKind[kind].task,
            idUsuario: target.idUsuario,
            idMcm: target.idMcm,
        });
        return idTaskTray;
    }
    async statusOf(kind, where, idMcms) {
        if (!idMcms.length)
            return [];
        const [task] = await this.dataSource.query(`
            SELECT TOP 1 IDTASKTRAY, STTASK, DTTASK
            FROM MLTASKTRAY WITH(NOLOCK)
            WHERE TPTASK = @0 AND ${where.idUsuario !== undefined ? 'IDUSUARIO' : 'IDMCM'} = @1
            ORDER BY IDTASKTRAY DESC
        `, [exports.DispatchKind[kind].task, where.idUsuario ?? where.idMcm]) ?? [];
        if (!task)
            return idMcms.map((idMcm) => ({ idMcm, state: 'never-sent', requestedAt: null, confirmedAt: null }));
        return this.resolveTask(kind, task, idMcms);
    }
    async statusOfTask(kind, idTaskTray, idMcms) {
        if (!idMcms.length)
            return [];
        const [task] = await this.dataSource.query(`
            SELECT IDTASKTRAY, STTASK, DTTASK FROM MLTASKTRAY WITH(NOLOCK) WHERE IDTASKTRAY = @0
        `, [idTaskTray]) ?? [];
        if (!task)
            return idMcms.map((idMcm) => ({ idMcm, state: 'never-sent', requestedAt: null, confirmedAt: null }));
        return this.resolveTask(kind, task, idMcms);
    }
    async resolveTask(kind, task, idMcms) {
        const requestedAt = new Date(task.DTTASK);
        if (Number(task.STTASK) !== ModulockerDispatchStatusService_1.TASK_GENERATED)
            return idMcms.map((idMcm) => ({ idMcm, state: 'queued', requestedAt, confirmedAt: null }));
        const mcms = idMcms.filter((id) => Number.isInteger(id)).join(', ');
        const commands = await this.dataSource.query(`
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
        `, [Number(task.IDTASKTRAY), exports.DispatchKind[kind].ack]);
        return idMcms.map((idMcm) => this.resolve(idMcm, requestedAt, commands.find((row) => Number(row.IDMCM) === idMcm)));
    }
    resolve(idMcm, requestedAt, command) {
        const status = (state, confirmedAt = null) => ({ idMcm, state, requestedAt, confirmedAt });
        if (!command)
            return status('not-dispatched');
        const stCmd = Number(command.STCMD);
        if (ModulockerDispatchStatusService_1.CMD_FAILED.includes(stCmd))
            return status('failed');
        if (stCmd !== ModulockerDispatchStatusService_1.CMD_EXECUTED)
            return status('sending');
        if (command.STRESULT === null || command.STRESULT === undefined)
            return status('awaiting-confirmation');
        if (Number(command.STRESULT) !== 0)
            return status('failed');
        return command.DTACK
            ? status('confirmed', new Date(command.DTACK))
            : status('awaiting-confirmation');
    }
};
exports.ModulockerDispatchStatusService = ModulockerDispatchStatusService;
ModulockerDispatchStatusService.TASK_OPEN = 0;
ModulockerDispatchStatusService.TASK_GENERATED = 2;
ModulockerDispatchStatusService.CMD_EXECUTED = 4;
ModulockerDispatchStatusService.CMD_FAILED = [3, 5, 8];
exports.ModulockerDispatchStatusService = ModulockerDispatchStatusService = ModulockerDispatchStatusService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], ModulockerDispatchStatusService);
//# sourceMappingURL=modulocker-dispatch-status.service.js.map