import { Injectable, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DatabaseConnection } from 'src/common/constants/database-con-names';
import {
    DataSource,
    EntitySubscriberInterface,
    InsertEvent,
    UpdateEvent,
    RemoveEvent,
} from 'typeorm';
import { SyncableHelper } from '../helper/syncable.helper';
import {
    SYNCABLE_ENTITY_BINDINGS,
    SyncableEntityEvent,
} from '../decorator/syncable-provider.decorator';

/**
 * Subscriber genérico que escuta eventos do TypeORM e cria syncables automaticamente
 * baseado nos bindings registrados via @SyncableProvider({ entityBinding: {...} })
 *
 * NOTA: Este subscriber escuta todas as entidades mas faz early-return rápido
 * para entidades sem bindings. O overhead é mínimo (apenas um Map.has()).
 */
@Injectable()
export class SyncableEntitySubscriber implements EntitySubscriberInterface {
    private readonly logger = new Logger(SyncableEntitySubscriber.name);

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly syncableHelper: SyncableHelper,
    ) {
        // Registra o subscriber no DataSource
        dataSource.subscribers.push(this);
        this.logger.log(
            `SyncableEntitySubscriber registrado - monitorando ${SYNCABLE_ENTITY_BINDINGS.size} entidade(s)`,
        );
    }

    /**
     * Verifica rapidamente se a entidade tem bindings registrados
     */
    private hasBindings(entityClass: Function): boolean {
        return SYNCABLE_ENTITY_BINDINGS.has(entityClass);
    }

    /**
     * Processa evento e cria syncables se necessário
     */
    private async processEvent(
        eventType: SyncableEntityEvent,
        entityClass: Function,
        entity: any,
    ): Promise<void> {
        const bindings = SYNCABLE_ENTITY_BINDINGS.get(entityClass);

        if (!bindings || bindings.length === 0) {
            return;
        }

        for (const { serviceName, config } of bindings) {
            // Verifica se este evento está habilitado
            if (!config.events?.includes(eventType)) {
                continue;
            }

            // Extrai o ID da entidade
            const idField = config.idField || 'id';
            const entityId = entity[idField];

            if (!entityId) {
                this.logger.warn(
                    `Campo ${idField} não encontrado na entidade ${entityClass.name} para o serviço ${serviceName}`,
                );
                continue;
            }

            try {
                await this.syncableHelper.creator(entityId, serviceName);
                this.logger.debug(
                    `Syncable criado: ${serviceName} para ${entityClass.name} (${entityId}) [${eventType}]`,
                );
            } catch (error) {
                this.logger.error(
                    `Erro ao criar syncable ${serviceName} para ${entityClass.name}: ${error.message}`,
                );
            }
        }
    }

    /**
     * Chamado após INSERT
     */
    async afterInsert(event: InsertEvent<any>): Promise<void> {
        if (!event.entity) return;

        const entityClass = event.metadata.target as Function;
        if (!this.hasBindings(entityClass)) return;

        await this.processEvent('onCreate', entityClass, event.entity);
    }

    /**
     * Chamado após UPDATE
     */
    async afterUpdate(event: UpdateEvent<any>): Promise<void> {
        if (!event.entity) return;

        const entityClass = event.metadata.target as Function;
        if (!this.hasBindings(entityClass)) return;

        await this.processEvent('onUpdate', entityClass, event.entity);
    }

    /**
     * Chamado após REMOVE (soft ou hard delete)
     */
    async afterRemove(event: RemoveEvent<any>): Promise<void> {
        if (!event.entity) return;

        const entityClass = event.metadata.target as Function;
        if (!this.hasBindings(entityClass)) return;

        await this.processEvent('onDelete', entityClass, event.entity);
    }
}
