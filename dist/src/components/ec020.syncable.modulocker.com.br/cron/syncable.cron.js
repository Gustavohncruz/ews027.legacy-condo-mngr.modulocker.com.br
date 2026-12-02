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
var SyncableCron_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncableCron = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const typeorm_1 = require("typeorm");
const syncable_lock_1 = require("../service/syncable.lock");
const syncable_service_1 = require("../service/syncable.service");
const syncable_1 = require("../syncable");
const syncable_interface_1 = require("../entity/syncable.interface");
const syncable_provider_decorator_1 = require("../decorator/syncable-provider.decorator");
const database_con_names_1 = require("../../../common/constants/database-con-names");
const typeorm_2 = require("@nestjs/typeorm");
let SyncableCron = SyncableCron_1 = class SyncableCron {
    constructor(lockService, dataSource, syncableService, dataSourcePg, dataSourceLegacy) {
        this.lockService = lockService;
        this.dataSource = dataSource;
        this.syncableService = syncableService;
        this.dataSourcePg = dataSourcePg;
        this.dataSourceLegacy = dataSourceLegacy;
        this.logger = new common_1.Logger(SyncableCron_1.name);
    }
    async handleTick() {
        const lock = await this.lockService.lock();
        if (!lock) {
            return;
        }
        try {
            await this.dispatchLegacy();
        }
        catch (error) {
            this.logger.error(`Erro no dispatch: ${error.message}`, error.stack);
        }
        finally {
            await this.lockService.release();
        }
    }
    buildNextTouchExpression() {
        const cases = [];
        for (const [name, opts] of syncable_provider_decorator_1.SYNCABLE_PROVIDER_OPTIONS) {
            if (opts.nextTouchMinutes && opts.nextTouchMinutes !== syncable_1.SYNCABLE_NEXT_TOUCH_MINUTES) {
                cases.push(`WHEN service = '${name.replace(/'/g, "''")}' THEN NOW() + interval '${opts.nextTouchMinutes} minutes'`);
            }
        }
        const fallback = `NOW() + interval '${syncable_1.SYNCABLE_NEXT_TOUCH_MINUTES} minutes'`;
        if (cases.length === 0)
            return fallback;
        return `CASE ${cases.join(' ')} ELSE ${fallback} END`;
    }
    async dispatch() {
        const nextTouchExpr = this.buildNextTouchExpression();
        const result = await this.dataSource.query(`
            UPDATE "${syncable_1.SYNCABLE_TABLE_NAME}" AS t
            SET
                "synchState" = '${syncable_interface_1.SyncableState.RunningSynch}',
                "attempts" = t."attempts" + 1,
                "nextSynchAttemp" = ${nextTouchExpr},
                "updatedAt" = NOW()
            WHERE t."id" IN (
                SELECT s."id"
                FROM "${syncable_1.SYNCABLE_TABLE_NAME}" s
                WHERE
                    (s."synchState" = '${syncable_interface_1.SyncableState.NotSynched}' AND s."attempts" < ${syncable_1.SYNCABLE_MAX_ATTEMPTS})
                    OR (s."synchState" = '${syncable_interface_1.SyncableState.ScheduledToRetry}' AND s."nextSynchAttemp" < NOW() AND s."attempts" < ${syncable_1.SYNCABLE_MAX_ATTEMPTS})
                    OR (s."synchState" = '${syncable_interface_1.SyncableState.RunningSynch}' AND s."nextSynchAttemp" < NOW() - interval '2 minutes')
            )
            RETURNING t."id"
        `);
        const rows = Array.isArray(result?.[0]) ? result[0] : result;
        if (!rows?.length) {
            return;
        }
        this.logger.log(`Dispatch batch: ${rows.length} syncables`);
        await Promise.all(rows.map(row => this.syncableService.publish(row.id)));
    }
    buildNextTouchExpressionPg() {
        const cases = [];
        for (const [name, opts] of syncable_provider_decorator_1.SYNCABLE_PROVIDER_OPTIONS) {
            if (opts.nextTouchMinutes && opts.nextTouchMinutes !== syncable_1.SYNCABLE_NEXT_TOUCH_MINUTES) {
                cases.push(`WHEN "service" = '${name.replace(/'/g, "''")}' THEN NOW() + interval '${opts.nextTouchMinutes} minutes'`);
            }
        }
        const fallback = `NOW() + interval '${syncable_1.SYNCABLE_NEXT_TOUCH_MINUTES} minutes'`;
        if (cases.length === 0)
            return fallback;
        return `CASE ${cases.join(' ')} ELSE ${fallback} END`;
    }
    async dispatchPostgres() {
        const nextTouchExpr = this.buildNextTouchExpressionPg();
        const result = await this.dataSourcePg.query(`
            UPDATE "${syncable_1.SYNCABLE_TABLE_NAME}" AS t
            SET
                "synchState" = '${syncable_interface_1.SyncableState.RunningSynch}',
                "attempts" = t."attempts" + 1,
                "nextSynchAttemp" = ${nextTouchExpr},
                "updatedAt" = NOW()
            WHERE t."id" IN (
                SELECT s."id"
                FROM "${syncable_1.SYNCABLE_TABLE_NAME}" s
                WHERE
                    (s."synchState" = '${syncable_interface_1.SyncableState.NotSynched}' AND s."attempts" < ${syncable_1.SYNCABLE_MAX_ATTEMPTS})
                    OR (s."synchState" = '${syncable_interface_1.SyncableState.ScheduledToRetry}' AND s."nextSynchAttemp" < NOW() AND s."attempts" < ${syncable_1.SYNCABLE_MAX_ATTEMPTS})
                    OR (s."synchState" = '${syncable_interface_1.SyncableState.RunningSynch}' AND s."nextSynchAttemp" < NOW() - interval '2 minutes')
            )
            RETURNING t."id"
        `);
        const rows = Array.isArray(result?.[0]) ? result[0] : result;
        if (!rows?.length) {
            return;
        }
        this.logger.log(`Dispatch batch Postgres: ${rows.length} syncables`);
        await Promise.all(rows.map(row => this.syncableService.publish(row.id)));
    }
    buildNextTouchExpressionLegacy() {
        const cases = [];
        for (const [name, opts] of syncable_provider_decorator_1.SYNCABLE_PROVIDER_OPTIONS) {
            if (opts.nextTouchMinutes && opts.nextTouchMinutes !== syncable_1.SYNCABLE_NEXT_TOUCH_MINUTES) {
                cases.push(`WHEN service = '${name.replace(/'/g, "''")}' THEN DATEADD(minute, ${opts.nextTouchMinutes}, SYSDATETIMEOFFSET())`);
            }
        }
        const fallback = `DATEADD(minute, ${syncable_1.SYNCABLE_NEXT_TOUCH_MINUTES}, SYSDATETIMEOFFSET())`;
        if (cases.length === 0)
            return fallback;
        return `CASE ${cases.join(' ')} ELSE ${fallback} END`;
    }
    async dispatchLegacy() {
        const nextTouchExpr = this.buildNextTouchExpressionLegacy();
        const result = await this.dataSourceLegacy.query(`
            UPDATE t
            SET 
                synchState = '${syncable_interface_1.SyncableState.RunningSynch}', 
                attempts = t.attempts + 1, 
                nextSynchAttemp = ${nextTouchExpr}, 
                updatedAt = SYSDATETIMEOFFSET()
            OUTPUT inserted.id
            FROM ${syncable_1.SYNCABLE_TABLE_NAME} AS t
            WHERE t.id IN (
                SELECT s.id
                FROM ${syncable_1.SYNCABLE_TABLE_NAME} s
                WHERE
                    (s.synchState = '${syncable_interface_1.SyncableState.NotSynched}' AND s.attempts < ${syncable_1.SYNCABLE_MAX_ATTEMPTS})
                    OR (s.synchState = '${syncable_interface_1.SyncableState.ScheduledToRetry}' AND s.nextSynchAttemp < SYSDATETIMEOFFSET() AND s.attempts < ${syncable_1.SYNCABLE_MAX_ATTEMPTS})
                    OR (s.synchState = '${syncable_interface_1.SyncableState.RunningSynch}' AND s.nextSynchAttemp < DATEADD(minute, -2, SYSDATETIMEOFFSET()))
            )
        `);
        const rows = Array.isArray(result) ? result : [];
        if (!rows?.length) {
            return;
        }
        this.logger.log(`Dispatch batch Legacy: ${rows.length} syncables`);
        await Promise.all(rows.map(row => this.syncableService.publish(row.id)));
    }
};
exports.SyncableCron = SyncableCron;
__decorate([
    (0, schedule_1.Interval)(Number(process.env.MANAGER_SYNCH_INTERVAL) || syncable_1.SYNCABLE_TICK_INTERVAL),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SyncableCron.prototype, "handleTick", null);
exports.SyncableCron = SyncableCron = SyncableCron_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_2.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __param(3, (0, typeorm_2.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __param(4, (0, typeorm_2.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [syncable_lock_1.SyncableLock,
        typeorm_1.DataSource,
        syncable_service_1.SyncableQueueService,
        typeorm_1.DataSource,
        typeorm_1.DataSource])
], SyncableCron);
//# sourceMappingURL=syncable.cron.js.map