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
var SyncableProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncableProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const syncable_1 = require("../syncable");
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const ioredis_1 = require("@nestjs-modules/ioredis");
const ioredis_2 = require("ioredis");
const redis_semaphore_1 = require("redis-semaphore");
const syncable_interface_1 = require("../entity/syncable.interface");
const syncable_dispatcher_provider_1 = require("../provider/syncable-dispatcher.provider");
const advisory_lock_service_1 = require("./advisory-lock.service");
const syncable_legacy_entity_1 = require("../entity/syncable-legacy.entity");
const database_con_names_1 = require("../../../common/constants/database-con-names");
const syncable_attempt_error_legacy_entity_1 = require("../entity/syncable-attempt-error-legacy.entity");
let SyncableProcessor = SyncableProcessor_1 = class SyncableProcessor extends bullmq_1.WorkerHost {
    constructor(legacyRepo, legacyErrorRepo, dispatcher, advisoryLock, redisClient) {
        super();
        this.legacyRepo = legacyRepo;
        this.legacyErrorRepo = legacyErrorRepo;
        this.dispatcher = dispatcher;
        this.advisoryLock = advisoryLock;
        this.redisClient = redisClient;
        this.logger = new common_1.Logger(SyncableProcessor_1.name);
        this.semaphores = new Map();
    }
    getSemaphore(serviceName, maxConcurrency) {
        let sem = this.semaphores.get(serviceName);
        if (!sem) {
            sem = new redis_semaphore_1.Semaphore(this.redisClient, `syncable:sem:${serviceName}`, maxConcurrency, {
                lockTimeout: 180000,
                acquireTimeout: 0,
                refreshInterval: 60000,
                onLockLost: (err) => {
                    this.logger.error(`[SyncableProcessor] Semaphore lease perdido para ${serviceName}: ${err.message}`);
                },
            });
            this.semaphores.set(serviceName, sem);
        }
        return sem;
    }
    resolveMaxAttempts(serviceName) {
        const options = syncable_dispatcher_provider_1.SyncableDispatcher.getProviderOptions(serviceName);
        return options?.attempts ?? syncable_1.SYNCABLE_MAX_ATTEMPTS;
    }
    resolveNextTouchMinutesForService(serviceName, result) {
        if (result?.nextTouchMinutes)
            return result.nextTouchMinutes;
        const options = syncable_dispatcher_provider_1.SyncableDispatcher.getProviderOptions(serviceName);
        if (options?.nextTouchMinutes)
            return options.nextTouchMinutes;
        return syncable_1.SYNCABLE_NEXT_TOUCH_MINUTES;
    }
    async loadSyncable(id) {
        return this.legacyRepo.findOne({
            where: {
                id: id,
                synchState: syncable_interface_1.SyncableState.RunningSynch,
            },
        });
    }
    async process(job, token) {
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
            where: { id: entityId, synchState: syncable_interface_1.SyncableState.RunningSynch }
        });
        if (!syncable) {
            this.logger.warn(`[SyncableProcessor] Syncable não encontrado ou não está em RunningSynch: ${entityId}`);
            return;
        }
        this.logger.log(`[SyncableProcessor] Syncable encontrado: ${syncable.id}, service: ${syncable.service}`);
        const providerOptions = syncable_dispatcher_provider_1.SyncableDispatcher.getProviderOptions(syncable.service);
        let semAcquired = false;
        let sem;
        if (providerOptions?.maxConcurrency) {
            sem = this.getSemaphore(syncable.service, providerOptions.maxConcurrency);
            semAcquired = await sem.tryAcquire();
            if (!semAcquired) {
                this.logger.warn(`[SyncableProcessor] Semáforo cheio para ${syncable.service} (max: ${providerOptions.maxConcurrency}), reagendando syncable ${syncable.id}`);
                const nextTouchMin = this.resolveNextTouchMinutesForService(syncable.service);
                const nextTouch = new Date();
                nextTouch.setMinutes(nextTouch.getMinutes() + nextTouchMin);
                syncable.synchState = syncable_interface_1.SyncableState.ScheduledToRetry;
                syncable.nextSynchAttemp = nextTouch;
                syncable.attempts = Math.max(syncable.attempts - 1, 0);
                await activeRepo.save(syncable);
                return;
            }
        }
        try {
            const semaphoreId = this.advisoryLock.getSemaphoreId(syncable.entityId, syncable.service);
            const lockResult = await this.advisoryLock.withLock(semaphoreId, async () => {
                if (token) {
                    await job.extendLock(token, 120000);
                }
                return this.executeSyncable(syncable, activeRepo, activeErrorRepo);
            });
            if (lockResult === null) {
                this.logger.warn(`Não foi possível adquirir lock para syncable ${syncable.id}`);
            }
        }
        finally {
            if (semAcquired && sem) {
                try {
                    await sem.release();
                }
                catch (err) {
                    this.logger.error(`[SyncableProcessor] Erro ao liberar semáforo para ${syncable.service}: ${err.message}`);
                }
            }
        }
    }
    async saveAttemptError(activeErrorRepo, syncable, errorMessage, entitySnapshot, executedAt, durationMs) {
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
        }
        catch (err) {
            this.logger.error(`[SyncableProcessor] Falha ao salvar attempt-error para ${syncable.id}: ${err.message}`);
        }
    }
    applyNextTouch(syncable, result) {
        const minutes = this.resolveNextTouchMinutesForService(syncable.service, result);
        const nextTouch = new Date();
        nextTouch.setMinutes(nextTouch.getMinutes() + minutes);
        syncable.nextSynchAttemp = nextTouch;
    }
    async executeSyncable(syncable, activeRepo, activeErrorRepo) {
        this.logger.log(`[SyncableProcessor] Executando syncable: ${syncable.id}, service: ${syncable.service}`);
        const executedAt = new Date();
        try {
            this.applyNextTouch(syncable);
            this.logger.log(`[SyncableProcessor] Chamando dispatcher.execute para: ${syncable.service}`);
            const result = await this.dispatcher.execute(syncable);
            const durationMs = Date.now() - executedAt.getTime();
            this.logger.log(`[SyncableProcessor] Resultado do dispatcher: ${result.success}`);
            if (result.success) {
                syncable.synchState = syncable_interface_1.SyncableState.Synched;
            }
            else {
                const maxAttempts = this.resolveMaxAttempts(syncable.service);
                const exhausted = syncable.attempts >= maxAttempts;
                syncable.synchState = exhausted
                    ? syncable_interface_1.SyncableState.Exhausted
                    : syncable_interface_1.SyncableState.ScheduledToRetry;
                this.applyNextTouch(syncable, result);
                await this.saveAttemptError(activeErrorRepo, syncable, result.errorMessage ?? 'Retornou falha sem mensagem', result.entitySnapshot, executedAt, durationMs);
                if (exhausted) {
                    this.logger.warn(`[SyncableProcessor] Syncable ${syncable.id} esgotou ${maxAttempts} tentativas — marcado como Exhausted`);
                    await this.dispatcher.executeOnExhausted(syncable);
                }
            }
            return result.success;
        }
        catch (error) {
            const durationMs = Date.now() - executedAt.getTime();
            this.logger.error(`[SyncableProcessor] Erro ao processar syncable ${syncable.id}: ${error.message}`, error.stack);
            const maxAttempts = this.resolveMaxAttempts(syncable.service);
            const exhausted = syncable.attempts >= maxAttempts;
            syncable.synchState = exhausted
                ? syncable_interface_1.SyncableState.Exhausted
                : syncable_interface_1.SyncableState.ScheduledToRetry;
            this.applyNextTouch(syncable);
            await this.saveAttemptError(activeErrorRepo, syncable, error.message, undefined, executedAt, durationMs);
            if (exhausted) {
                await this.dispatcher.executeOnExhausted(syncable);
            }
            return false;
        }
        finally {
            await activeRepo.save(syncable);
        }
    }
};
exports.SyncableProcessor = SyncableProcessor;
exports.SyncableProcessor = SyncableProcessor = SyncableProcessor_1 = __decorate([
    (0, bullmq_1.Processor)(syncable_1.SYNCABLE_RUNNER_QUEUE, {
        concurrency: 10,
        lockDuration: 120000,
    }),
    __param(0, (0, typeorm_1.InjectRepository)(syncable_legacy_entity_1.SyncableLegacyModel, database_con_names_1.DatabaseConnection.Legacy)),
    __param(1, (0, typeorm_1.InjectRepository)(syncable_attempt_error_legacy_entity_1.SyncableAttemptErrorLegacyModel, database_con_names_1.DatabaseConnection.Legacy)),
    __param(4, (0, ioredis_1.InjectRedis)()),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        syncable_dispatcher_provider_1.SyncableDispatcher,
        advisory_lock_service_1.AdvisoryLockService,
        ioredis_2.default])
], SyncableProcessor);
//# sourceMappingURL=syncable.processor.js.map