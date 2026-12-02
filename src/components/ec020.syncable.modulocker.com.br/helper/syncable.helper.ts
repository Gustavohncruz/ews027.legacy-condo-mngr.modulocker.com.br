import { Injectable } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, Not } from 'typeorm';
import { SyncableLegacyModel } from '../entity/syncable-legacy.entity';
import { SyncableState } from '../entity/syncable.interface';
import { DatabaseConnection } from 'src/common/constants/database-con-names';

@Injectable()
export class SyncableHelper {
    constructor(
        @InjectRepository(SyncableLegacyModel, DatabaseConnection.Legacy)
        private readonly synchRepo: Repository<SyncableLegacyModel>,
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) { }

    /**
     *
     * @param entityId
     */
    async release(entityId: string, serviceName?: string): Promise<boolean> {
        const queryRunner = await this.dataSource.createQueryRunner();

        if (queryRunner === null || queryRunner === undefined)
            throw new Error('Erro ao alocar o queryRunner em releaseDevice');

        try {
            await queryRunner.startTransaction();

            const items = await queryRunner.manager.find(SyncableLegacyModel, {
                where: {
                    entityId: entityId,
                    synchState: Not(SyncableState.Synched),
                    service: serviceName,
                },
            });

            if (items !== null && items.length > 0) {
                for (const item of items) {
                    item.synchState = SyncableState.Synched;
                    await queryRunner.manager.save(item);
                }
            }

            await queryRunner.commitTransaction();

            return true;
        } catch (error) {
            await queryRunner.rollbackTransaction();

            return false;
        } finally {
            await queryRunner.release();
        }
    }

    /**
     * Cria ou atualiza um registro syncable para a entidade
     * Se já existir um registro pendente (não sincronizado), apenas reseta para tentar novamente
     * @param entityId ID da entidade
     * @param serviceName Nome do serviço syncable
     * @returns O registro syncable criado ou atualizado
     */
    async creator(entityId: string, serviceName: string): Promise<SyncableLegacyModel> {
        // Verifica se já existe um registro pendente para esta entidade/serviço
        const existing = await this.synchRepo.findOne({
            where: {
                entityId: entityId,
                service: serviceName,
                synchState: Not(SyncableState.Synched),
            },
        });

        if (existing) {
            // Se já existe um pendente, apenas reseta para tentar novamente
            existing.attempts = 0;
            existing.nextSynchAttemp = new Date();
            existing.synchState = SyncableState.NotSynched;
            return await this.synchRepo.save(existing);
        }

        // Cria novo registro
        const syncable = new SyncableLegacyModel();
        syncable.entityId = entityId;
        syncable.service = serviceName;
        syncable.attempts = 0;
        syncable.nextSynchAttemp = new Date();
        syncable.synchState = SyncableState.NotSynched;

        return await this.synchRepo.save(syncable);
    }
}
