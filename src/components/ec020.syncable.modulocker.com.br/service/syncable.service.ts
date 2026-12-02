import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Queue } from 'bullmq';
import { SYNCABLE_JOB_INITIAL_DELAY, SYNCABLE_RUNNER_QUEUE } from '../syncable';

export interface SyncableAddInterface {
    success: boolean;
    message: string;
    jobId?: string;
    error?: string;
}

@Injectable()
export class SyncableQueueService {
    constructor(
        @InjectQueue(SYNCABLE_RUNNER_QUEUE)
        private readonly syncableQueue: Queue,
    ) { }

    /**
     * @description
     * @param entityId
     * @returns
     */
    async publish(entityId: string): Promise<SyncableAddInterface> {
        // BullMQ não permite ':' no jobId, usar '_' como separador
        const jobId = `syncable_${entityId.replace(/-/g, '')}`;

        try {
            // Remove job failed anterior com mesmo ID para evitar bloqueio permanente
            const existing = await this.syncableQueue.getJob(jobId);
            if (existing) {
                const state = await existing.getState();
                if (state === 'failed' || state === 'completed') {
                    await existing.remove();
                }
            }

            const job = await this.syncableQueue.add(
                SYNCABLE_RUNNER_QUEUE,
                {
                    type: SYNCABLE_RUNNER_QUEUE,
                    requestTime: new Date(),
                    entity: entityId,
                },
                {
                    jobId,
                    delay: +SYNCABLE_JOB_INITIAL_DELAY,
                    removeOnComplete: true,
                    removeOnFail: false,
                },
            );

            Logger.debug(
                `Job adicionado à fila ${SYNCABLE_RUNNER_QUEUE} - ID: ${job.id}`,
            );

            return {
                success: true,
                message: 'Sincronização iniciada com sucesso',
                jobId: job.id,
            };
        } catch (error) {
            Logger.error(
                `Erro ao iniciar sincronização: ${error.message}`,
                error.stack,
            );

            return {
                success: false,
                message: 'Erro ao iniciar sincronização',
                error: error.message,
            };
        }
    }
}
