import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, QueryRunner } from 'typeorm';
import { DatabaseConnection } from 'src/common/constants/database-con-names';

interface LockHandle {
    queryRunner: QueryRunner;
    semaphoreId: number;
    resourceName: string;
    acquiredAt: Date;
}

@Injectable()
export class AdvisoryLockService implements OnModuleDestroy {
    private readonly activeLocks: Map<number, LockHandle> = new Map();
    private readonly logger = new Logger(AdvisoryLockService.name);

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) { }

    async onModuleDestroy() {
        for (const [semaphoreId] of this.activeLocks) {
            await this.unlock(semaphoreId);
        }
    }

    /**
     * @description Gera um ID único para o semáforo baseado na entidade e serviço
     */
    getSemaphoreId(entityId: string, service: string): number {
        const combined = `${entityId}:${service}`;
        let hash = 0;
        for (let i = 0; i < combined.length; i++) {
            const char = combined.charCodeAt(i);
            hash = (hash << 5) - hash + char;
            hash = hash & hash;
        }
        return Math.abs(hash);
    }

    /**
     * @description Adquire um app lock (MSSQL) mantendo a conexão aberta
     * @returns true se o lock foi adquirido, false caso contrário
     */
    async tryLock(
        semaphoreId: number,
        timeoutMs: number = 15000,
    ): Promise<boolean> {
        if (this.activeLocks.has(semaphoreId)) {
            this.logger.warn(`Lock ${semaphoreId} já está ativo nesta instância`);
            return false;
        }

        const queryRunner = this.dataSource.createQueryRunner();
        const resourceName = `syncable_lock_${semaphoreId}`;

        try {
            await queryRunner.connect();

            const result = await queryRunner.query(
                `DECLARE @result INT;
                 EXEC @result = sp_getapplock
                    @Resource = '${resourceName}',
                    @LockMode = 'Exclusive',
                    @LockOwner = 'Session',
                    @LockTimeout = ${timeoutMs};
                 SELECT @result AS lockResult;`,
            );

            const lockResult = result[0]?.lockResult;

            // 0 = concedido imediatamente, 1 = concedido após espera
            if (lockResult >= 0) {
                this.activeLocks.set(semaphoreId, {
                    queryRunner,
                    semaphoreId,
                    resourceName,
                    acquiredAt: new Date(),
                });
                return true;
            }

            await queryRunner.release();
            return false;
        } catch (error) {
            this.logger.error(
                `Erro ao adquirir lock ${semaphoreId}: ${error.message}`,
            );
            await queryRunner.release();
            return false;
        }
    }

    /**
     * @description Libera o app lock (MSSQL) e a conexão associada
     */
    async unlock(semaphoreId: number): Promise<void> {
        const handle = this.activeLocks.get(semaphoreId);

        if (!handle) {
            this.logger.warn(`Tentativa de liberar lock inexistente: ${semaphoreId}`);
            return;
        }

        try {
            await handle.queryRunner.query(
                `EXEC sp_releaseapplock
                    @Resource = '${handle.resourceName}',
                    @LockOwner = 'Session';`,
            );
        } catch (error) {
            this.logger.warn(`Erro ao liberar lock ${semaphoreId}: ${error.message}`);
        } finally {
            await handle.queryRunner.release();
            this.activeLocks.delete(semaphoreId);
        }
    }

    /**
     * @description Verifica se um lock está ativo
     */
    isLocked(semaphoreId: number): boolean {
        return this.activeLocks.has(semaphoreId);
    }

    /**
     * @description Executa uma função com lock automático
     */
    async withLock<T>(
        semaphoreId: number,
        fn: () => Promise<T>,
        timeoutMs: number = 15000,
    ): Promise<T | null> {
        const acquired = await this.tryLock(semaphoreId, timeoutMs);

        if (!acquired) {
            return null;
        }

        try {
            return await fn();
        } finally {
            await this.unlock(semaphoreId);
        }
    }
}
