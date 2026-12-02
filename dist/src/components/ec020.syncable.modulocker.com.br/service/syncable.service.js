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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncableQueueService = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const bullmq_2 = require("bullmq");
const syncable_1 = require("../syncable");
let SyncableQueueService = class SyncableQueueService {
    constructor(syncableQueue) {
        this.syncableQueue = syncableQueue;
    }
    async publish(entityId) {
        const jobId = `syncable_${entityId.replace(/-/g, '')}`;
        try {
            const existing = await this.syncableQueue.getJob(jobId);
            if (existing) {
                const state = await existing.getState();
                if (state === 'failed' || state === 'completed') {
                    await existing.remove();
                }
            }
            const job = await this.syncableQueue.add(syncable_1.SYNCABLE_RUNNER_QUEUE, {
                type: syncable_1.SYNCABLE_RUNNER_QUEUE,
                requestTime: new Date(),
                entity: entityId,
            }, {
                jobId,
                delay: +syncable_1.SYNCABLE_JOB_INITIAL_DELAY,
                removeOnComplete: true,
                removeOnFail: false,
            });
            common_1.Logger.debug(`Job adicionado à fila ${syncable_1.SYNCABLE_RUNNER_QUEUE} - ID: ${job.id}`);
            return {
                success: true,
                message: 'Sincronização iniciada com sucesso',
                jobId: job.id,
            };
        }
        catch (error) {
            common_1.Logger.error(`Erro ao iniciar sincronização: ${error.message}`, error.stack);
            return {
                success: false,
                message: 'Erro ao iniciar sincronização',
                error: error.message,
            };
        }
    }
};
exports.SyncableQueueService = SyncableQueueService;
exports.SyncableQueueService = SyncableQueueService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, bullmq_1.InjectQueue)(syncable_1.SYNCABLE_RUNNER_QUEUE)),
    __metadata("design:paramtypes", [bullmq_2.Queue])
], SyncableQueueService);
//# sourceMappingURL=syncable.service.js.map