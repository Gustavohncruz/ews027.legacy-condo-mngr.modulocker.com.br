import { Processor, WorkerHost } from '@nestjs/bullmq';
import { SYNCABLE_MAX_ATTEMPTS, SYNCABLE_NEXT_TOUCH_MINUTES, SYNCABLE_RUNNER_QUEUE } from '../syncable';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectRedis } from '@nestjs-modules/ioredis';
import Redis from 'ioredis';
import { Semaphore } from 'redis-semaphore';
import { SyncableModel } from '../entity/syncable.entity';
import { SyncableAttemptErrorModel } from '../entity/syncable-attempt-error.entity';
import { ISyncableResult, SyncableState } from '../entity/syncable.interface';
import { SyncableDispatcher } from '../provider/syncable-dispatcher.provider';
import { AdvisoryLockService } from './advisory-lock.service';
import { SyncableLegacyModel } from '../entity/syncable-legacy.entity';
import { DatabaseConnection } from 'src/common/constants/database-con-names';
import { SyncableAttemptErrorLegacyModel } from '../entity/syncable-attempt-error-legacy.entity';

@Processor(SYNCABLE_RUNNER_QUEUE, {
    concurrency: 10,
    lockDuration: 120000,
})
export class SyncableProcessor extends WorkerHost {
    private readonly logger = new Logger(SyncableProcessor.name);
    private readonly semaphores = new Map<string, Semaphore>();

    constructor(      

        @InjectRepository(SyncableLegacyModel, DatabaseConnection.Legacy) 
        private readonly legacyRepo: Repository<SyncableLegacyModel>,
        @InjectRepository(SyncableAttemptErrorLegacyModel, DatabaseConnection.Legacy) 
        private readonly legacyErrorRepo: Repository<SyncableAttemptErrorLegacyModel>,
        
        private readonly dispatcher: SyncableDispatcher,
        private readonly advisoryLock: AdvisoryLockService,
        @InjectRedis()
        private readonly redisClient: Redis,
    ) {
        super();
    }

    /**
     * @description Obtém ou cria um Semaphore para o provider
     */
    private getSemaphore(serviceName: string, maxConcurrency: number): Semaphore {
        let sem = this.semaphores.get(serviceName);
        if (!sem) {
            sem = new Semaphore(
                this.redisClient,
                `syncable:sem:${serviceName}`,
                maxConcurrency,
                {
                    lockTimeout: 180000,      // lease 3 min (cobre lockDuration 120s + margem)
                    acquireTimeout: 0,        // non-blocking: retorna imediatamente se cheio
                    refreshInterval: 60000,   // renova lease a cada 1 min
                    onLockLost: (err) => {
                        this.logger.error(`[SyncableProcessor] Semaphore lease perdido para ${serviceName}: ${err.message}`);
                    },
                },
            );
            this.semaphores.set(serviceName, sem);
        }
        return sem;
    }

    /**
     * @description Resolve o maxAttempts: decorator > constante global
     */
    private resolveMaxAttempts(serviceName: string): number {
        const options = SyncableDispatcher.getProviderOptions(serviceName);
        return options?.attempts ?? SYNCABLE_MAX_ATTEMPTS;
    }

    /**
     * @description Resolve o next-touch em minutos: resultado > decorator > constante global
     */
    private resolveNextTouchMinutesForService(serviceName: string, result?: ISyncableResult): number {
        if (result?.nextTouchMinutes) return result.nextTouchMinutes;
        const options = SyncableDispatcher.getProviderOptions(serviceName);
        if (options?.nextTouchMinutes) return options.nextTouchMinutes;
        return SYNCABLE_NEXT_TOUCH_MINUTES;
    }

    /**
     * @description Carrega o syncable em estado de processamento
     */
    private async loadSyncable(id: string): Promise<SyncableModel | null> {
        return this.legacyRepo.findOne({
            where: {
                id: id,
                synchState: SyncableState.RunningSynch,
            },
        });
    }

    /**
     * @description Processa um job de sincronização
     */
    async process(job: Job, token?: string): Promise<any> {
        this.logger.log(`[SyncableProcessor] Recebido job: ${job?.id}`);

        const entityId = job?.data?.entity;        

        const activeRepo = this.legacyRepo;
        const activeErrorRepo = this.legacyErrorRepo;

        if (!entityId) {
            this.logger.warn('[SyncableProcessor] Job sem entityId');
            return;
        }

        this.logger.log(`[SyncableProcessor] Processando entityId: ${entityId}`);
        
        const syncable = await activeRepo.findOne({
            where: { id: entityId, synchState: SyncableState.RunningSynch } as any
        });

        if (!syncable) {
            this.logger.warn(`[SyncableProcessor] Syncable não encontrado ou não está em RunningSynch: ${entityId}`);
            return;
        }

        this.logger.log(`[SyncableProcessor] Syncable encontrado: ${syncable.id}, service: ${syncable.service}`);

        // Verifica concorrência máxima via semáforo distribuído
        const providerOptions = SyncableDispatcher.getProviderOptions(syncable.service);
        let semAcquired = false;
        let sem: Semaphore | undefined;

        if (providerOptions?.maxConcurrency) {
            sem = this.getSemaphore(syncable.service, providerOptions.maxConcurrency);
            // acquireTimeout=0: tryAcquire retorna false imediatamente se cheio
            semAcquired = await sem.tryAcquire();

            if (!semAcquired) {
                this.logger.warn(
                    `[SyncableProcessor] Semáforo cheio para ${syncable.service} (max: ${providerOptions.maxConcurrency}), reagendando syncable ${syncable.id}`,
                );
                const nextTouchMin = this.resolveNextTouchMinutesForService(syncable.service);
                const nextTouch = new Date();
                nextTouch.setMinutes(nextTouch.getMinutes() + nextTouchMin);
                syncable.synchState = SyncableState.ScheduledToRetry;
                syncable.nextSynchAttemp = nextTouch;
                syncable.attempts = Math.max(syncable.attempts - 1, 0); // não penaliza tentativa por rate limit
                await activeRepo.save(syncable);
                return;
            }
        }

        try {
            const semaphoreId = this.advisoryLock.getSemaphoreId(
                syncable.entityId,
                syncable.service,
            );

            const lockResult = await this.advisoryLock.withLock(semaphoreId, async () => {
                if (token) {
                    await job.extendLock(token, 120000);
                }
                return this.executeSyncable(syncable, activeRepo, activeErrorRepo);
            });

            if (lockResult === null) {
                this.logger.warn(
                    `Não foi possível adquirir lock para syncable ${syncable.id}`,
                );
            }
        } finally {
            // Libera slot do semáforo distribuído
            if (semAcquired && sem) {
                try {
                    await sem.release();
                } catch (err: any) {
                    this.logger.error(`[SyncableProcessor] Erro ao liberar semáforo para ${syncable.service}: ${err.message}`);
                }
            }
        }
    }

    /**
     * @description Registra o erro de uma tentativa na tbl_901
     */
    private async saveAttemptError(
        activeErrorRepo: Repository<any>,
        syncable: SyncableModel,
        errorMessage: string,
        entitySnapshot: Record<string, any> | undefined,
        executedAt: Date,
        durationMs: number,
    ): Promise<void> {
        try {
            const error = activeErrorRepo.create({
                syncableId: syncable.id,
                attempt: syncable.attempts,
                service: syncable.service,
                entityId: syncable.entityId,
                errorMessage,
                entitySnapshot: entitySnapshot ?? null,
                executedAt,
                durationMs,
            });
            await activeErrorRepo.save(error);
        } catch (err: any) {
            this.logger.error(
                `[SyncableProcessor] Falha ao salvar attempt-error para ${syncable.id}: ${err.message}`,
            );
        }
    }

    /**
     * @description Aplica o nextSynchAttemp baseado na prioridade: resultado > decorator > constante
     */
    private applyNextTouch(syncable: SyncableModel, result?: ISyncableResult): void {
        const minutes = this.resolveNextTouchMinutesForService(syncable.service, result);
        const nextTouch = new Date();
        nextTouch.setMinutes(nextTouch.getMinutes() + minutes);
        syncable.nextSynchAttemp = nextTouch;
    }

    /**
     * @description Executa a sincronização com o lock já adquirido
     */
    private async executeSyncable(syncable: any, activeRepo: Repository<any>, activeErrorRepo: Repository<any>): Promise<boolean> {
        this.logger.log(`[SyncableProcessor] Executando syncable: ${syncable.id}, service: ${syncable.service}`);

        const executedAt = new Date();

        try {
            // next-touch inicial (segurança contra stall)
            this.applyNextTouch(syncable);

            this.logger.log(`[SyncableProcessor] Chamando dispatcher.execute para: ${syncable.service}`);
            const result: ISyncableResult = await this.dispatcher.execute(syncable);
            const durationMs = Date.now() - executedAt.getTime();
            this.logger.log(`[SyncableProcessor] Resultado do dispatcher: ${result.success}`);

            if (result.success) {
                syncable.synchState = SyncableState.Synched;
            } else {
                const maxAttempts = this.resolveMaxAttempts(syncable.service);
                const exhausted = syncable.attempts >= maxAttempts;
                syncable.synchState = exhausted
                    ? SyncableState.Exhausted
                    : SyncableState.ScheduledToRetry;

                // Aplica next-touch dinâmico do resultado (se retornado)
                this.applyNextTouch(syncable, result);

                await this.saveAttemptError(
                    activeErrorRepo,
                    syncable,
                    result.errorMessage ?? 'Retornou falha sem mensagem',
                    result.entitySnapshot,
                    executedAt,
                    durationMs,
                );

                if (exhausted) {
                    this.logger.warn(
                        `[SyncableProcessor] Syncable ${syncable.id} esgotou ${maxAttempts} tentativas — marcado como Exhausted`,
                    );
                    await this.dispatcher.executeOnExhausted(syncable);
                }
            }

            return result.success;
        } catch (error: any) {
            const durationMs = Date.now() - executedAt.getTime();
            this.logger.error(
                `[SyncableProcessor] Erro ao processar syncable ${syncable.id}: ${error.message}`,
                error.stack,
            );

            const maxAttempts = this.resolveMaxAttempts(syncable.service);
            const exhausted = syncable.attempts >= maxAttempts;
            syncable.synchState = exhausted
                ? SyncableState.Exhausted
                : SyncableState.ScheduledToRetry;

            // Aplica next-touch do decorator (sem resultado para consultar)
            this.applyNextTouch(syncable);

            await this.saveAttemptError(
                activeErrorRepo,
                syncable,
                error.message,
                undefined,
                executedAt,
                durationMs,
            );

            if (exhausted) {
                await this.dispatcher.executeOnExhausted(syncable);
            }

            return false;
        } finally {
            await activeRepo.save(syncable);
        }
    }
}
