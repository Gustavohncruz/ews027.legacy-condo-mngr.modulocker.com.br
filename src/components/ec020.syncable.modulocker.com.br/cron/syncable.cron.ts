import { Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { DataSource } from 'typeorm';
import { SyncableLock } from '../service/syncable.lock';
import { SyncableQueueService } from '../service/syncable.service';
import {
    SYNCABLE_MAX_ATTEMPTS,
    SYNCABLE_NEXT_TOUCH_MINUTES,
    SYNCABLE_TABLE_NAME,
    SYNCABLE_TICK_INTERVAL,
} from '../syncable';
import { SyncableState } from '../entity/syncable.interface';
import { SYNCABLE_PROVIDER_OPTIONS } from '../decorator/syncable-provider.decorator';
import { DatabaseConnection } from 'src/common/constants/database-con-names';
import { InjectDataSource } from '@nestjs/typeorm';

@Injectable()
export class SyncableCron {
    private readonly logger = new Logger(SyncableCron.name);

    constructor(
        private readonly lockService: SyncableLock,
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly syncableService: SyncableQueueService,

        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSourcePg: DataSource,

        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSourceLegacy: DataSource,
    ) { }

    /**
     * @description tick - executa a cada intervalo configurado
     */
    @Interval(
        Number(process.env.MANAGER_SYNCH_INTERVAL) || SYNCABLE_TICK_INTERVAL,
    )
    async handleTick() {
        const lock: boolean = await this.lockService.lock();

        if (!lock) {
            return;
        }

        try {
            //await this.dispatch();
            await this.dispatchLegacy();         
        } catch (error: any) {
            this.logger.error(`Erro no dispatch: ${error.message}`, error.stack);
        } finally {
            await this.lockService.release();
        }
    }

    /**
     * @description Monta expressão SQL CASE WHEN para next-touch por service.
     * Cada provider pode ter um nextTouchMinutes diferente via decorator.
     * Fallback: SYNCABLE_NEXT_TOUCH_MINUTES (constante global).
     */
    private buildNextTouchExpression(): string {
        const cases: string[] = [];
        for (const [name, opts] of SYNCABLE_PROVIDER_OPTIONS) {
            if (opts.nextTouchMinutes && opts.nextTouchMinutes !== SYNCABLE_NEXT_TOUCH_MINUTES) {
                cases.push(
                    `WHEN service = '${name.replace(/'/g, "''")}' THEN NOW() + interval '${opts.nextTouchMinutes} minutes'`,
                );
            }
        }
        const fallback = `NOW() + interval '${SYNCABLE_NEXT_TOUCH_MINUTES} minutes'`;
        if (cases.length === 0) return fallback;
        return `CASE ${cases.join(' ')} ELSE ${fallback} END`;
    }

    /**
     * @description Batch dispatch — uma única query UPDATE...RETURNING
     * Atualiza todos os syncables pendentes de uma vez e retorna os IDs para publish.
     */
    private async dispatch() {
        const nextTouchExpr = this.buildNextTouchExpression();

        const result = await this.dataSource.query(`
            UPDATE "${SYNCABLE_TABLE_NAME}" AS t
            SET
                "synchState" = '${SyncableState.RunningSynch}',
                "attempts" = t."attempts" + 1,
                "nextSynchAttemp" = ${nextTouchExpr},
                "updatedAt" = NOW()
            WHERE t."id" IN (
                SELECT s."id"
                FROM "${SYNCABLE_TABLE_NAME}" s
                WHERE
                    (s."synchState" = '${SyncableState.NotSynched}' AND s."attempts" < ${SYNCABLE_MAX_ATTEMPTS})
                    OR (s."synchState" = '${SyncableState.ScheduledToRetry}' AND s."nextSynchAttemp" < NOW() AND s."attempts" < ${SYNCABLE_MAX_ATTEMPTS})
                    OR (s."synchState" = '${SyncableState.RunningSynch}' AND s."nextSynchAttemp" < NOW() - interval '2 minutes')
            )
            RETURNING t."id"
        `);

        // TypeORM pode retornar [rowsArray, affectedCount] ou rowsArray direto
        const rows: { id: string }[] = Array.isArray(result?.[0]) ? result[0] : result;

        if (!rows?.length) {
            return;
        }

        this.logger.log(`Dispatch batch: ${rows.length} syncables`);

        // Publica todos os IDs no BullMQ em paralelo
        await Promise.all(
            rows.map(row => this.syncableService.publish(row.id)),
        );
    }

    private buildNextTouchExpressionPg(): string {
        const cases: string[] = [];
        
        for (const [name, opts] of SYNCABLE_PROVIDER_OPTIONS) {
            if (opts.nextTouchMinutes && opts.nextTouchMinutes !== SYNCABLE_NEXT_TOUCH_MINUTES) {
                cases.push(
                    `WHEN "service" = '${name.replace(/'/g, "''")}' THEN NOW() + interval '${opts.nextTouchMinutes} minutes'`
                );
            }
        }
        
        const fallback = `NOW() + interval '${SYNCABLE_NEXT_TOUCH_MINUTES} minutes'`;
        
        if (cases.length === 0) return fallback;
        
        return `CASE ${cases.join(' ')} ELSE ${fallback} END`;
    }

    private async dispatchPostgres() {
        const nextTouchExpr = this.buildNextTouchExpressionPg();
        
        const result = await this.dataSourcePg.query(`
            UPDATE "${SYNCABLE_TABLE_NAME}" AS t
            SET
                "synchState" = '${SyncableState.RunningSynch}',
                "attempts" = t."attempts" + 1,
                "nextSynchAttemp" = ${nextTouchExpr},
                "updatedAt" = NOW()
            WHERE t."id" IN (
                SELECT s."id"
                FROM "${SYNCABLE_TABLE_NAME}" s
                WHERE
                    (s."synchState" = '${SyncableState.NotSynched}' AND s."attempts" < ${SYNCABLE_MAX_ATTEMPTS})
                    OR (s."synchState" = '${SyncableState.ScheduledToRetry}' AND s."nextSynchAttemp" < NOW() AND s."attempts" < ${SYNCABLE_MAX_ATTEMPTS})
                    OR (s."synchState" = '${SyncableState.RunningSynch}' AND s."nextSynchAttemp" < NOW() - interval '2 minutes')
            )
            RETURNING t."id"
        `);

        // Extrai os IDs retornados pelo Postgres
        const rows: { id: string }[] = Array.isArray(result?.[0]) ? result[0] : result;
        
        if (!rows?.length) {
            return;
        }

        this.logger.log(`Dispatch batch Postgres: ${rows.length} syncables`);

        // Publica avisando que veio do Postgres
        await Promise.all(
            rows.map(row => this.syncableService.publish(row.id))
        );
    }
    
    private buildNextTouchExpressionLegacy(): string {
        const cases: string[] = [];
        
        for (const [name, opts] of SYNCABLE_PROVIDER_OPTIONS) {
            if (opts.nextTouchMinutes && opts.nextTouchMinutes !== SYNCABLE_NEXT_TOUCH_MINUTES) {
                // T-SQL: DATEADD(minute, X, SYSDATETIMEOFFSET())
                cases.push(
                    `WHEN service = '${name.replace(/'/g, "''")}' THEN DATEADD(minute, ${opts.nextTouchMinutes}, SYSDATETIMEOFFSET())`
                );
            }
        }
        
        const fallback = `DATEADD(minute, ${SYNCABLE_NEXT_TOUCH_MINUTES}, SYSDATETIMEOFFSET())`;
        
        if (cases.length === 0) return fallback;
        
        return `CASE ${cases.join(' ')} ELSE ${fallback} END`;
    }

    private async dispatchLegacy() {
        const nextTouchExpr = this.buildNextTouchExpressionLegacy();
        
        const result = await this.dataSourceLegacy.query(`
            UPDATE t
            SET 
                synchState = '${SyncableState.RunningSynch}', 
                attempts = t.attempts + 1, 
                nextSynchAttemp = ${nextTouchExpr}, 
                updatedAt = SYSDATETIMEOFFSET()
            OUTPUT inserted.id
            FROM ${SYNCABLE_TABLE_NAME} AS t
            WHERE t.id IN (
                SELECT s.id
                FROM ${SYNCABLE_TABLE_NAME} s
                WHERE
                    (s.synchState = '${SyncableState.NotSynched}' AND s.attempts < ${SYNCABLE_MAX_ATTEMPTS})
                    OR (s.synchState = '${SyncableState.ScheduledToRetry}' AND s.nextSynchAttemp < SYSDATETIMEOFFSET() AND s.attempts < ${SYNCABLE_MAX_ATTEMPTS})
                    OR (s.synchState = '${SyncableState.RunningSynch}' AND s.nextSynchAttemp < DATEADD(minute, -2, SYSDATETIMEOFFSET()))
            )
        `);

        const rows: { id: string }[] = Array.isArray(result) ? result : [];
        
        if (!rows?.length) {
            return;
        }

        this.logger.log(`Dispatch batch Legacy: ${rows.length} syncables`);

        await Promise.all(
            rows.map(row => this.syncableService.publish(row.id))
        );
    }
}
