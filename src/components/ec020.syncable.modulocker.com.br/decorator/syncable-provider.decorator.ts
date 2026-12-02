import { SetMetadata } from '@nestjs/common';

export const SYNCABLE_PROVIDER_METADATA = 'SYNCABLE_PROVIDER_METADATA';

/**
 * Eventos do TypeORM que disparam criação automática de syncables
 */
export type SyncableEntityEvent = 'onCreate' | 'onUpdate' | 'onDelete';

/**
 * Configuração de binding com entidade TypeORM
 */
export interface SyncableEntityBinding {
    /**
     * Classe da entidade TypeORM (ex: IntegrationUserEntity)
     */
    entity: Function;

    /**
     * Campo da entidade que contém o UUID para o syncable
     * @default 'id'
     */
    idField?: string;

    /**
     * Eventos que disparam criação do syncable
     * @default ['onCreate']
     */
    events?: SyncableEntityEvent[];

    /**
     * Habilita/desabilita o binding automático
     * @default false
     */
    enabled?: boolean;
}

export interface SyncableProviderOptions {
    /**
     * Nome único do serviço syncable
     */
    name: string;

    /**
     * Configuração de binding automático com entidade
     * Quando configurado, cria syncables automaticamente nos eventos especificados
     */
    entityBinding?: SyncableEntityBinding;

    /**
     * Intervalo padrão (em minutos) para next-touch em caso de retry.
     * Pode ser sobrescrito dinamicamente pelo resultado do provider (ISyncableResult.nextTouchMinutes).
     * @default SYNCABLE_NEXT_TOUCH_MINUTES (2)
     */
    nextTouchMinutes?: number;

    /**
     * Número máximo de tentativas antes de marcar como Exhausted.
     * @default 10
     */
    attempts?: number;

    /**
     * Quantidade máxima de execuções concorrentes cross-pod para este provider.
     * Controlado via semáforo distribuído no Redis (redis-semaphore).
     * Útil para respeitar rate limits de APIs externas.
     * @default undefined (sem limite)
     */
    maxConcurrency?: number;
}

/**
 * Registry global de providers com entity binding
 * Usado pelo SyncableEntitySubscriber para saber quais entidades monitorar
 */
export const SYNCABLE_ENTITY_BINDINGS: Map<
    Function,
    { serviceName: string; config: SyncableEntityBinding }[]
> = new Map();

/**
 * Registry global de options por provider name
 * Usado pelo SyncableProcessor e SyncableCron para resolver configurações por provider
 */
export const SYNCABLE_PROVIDER_OPTIONS: Map<string, SyncableProviderOptions> = new Map();

/**
 * @description Decorator para registrar automaticamente um provider de sincronização
 *
 * @example
 * Básico (sem binding automático):
 * ```typescript
 * @Injectable()
 * @SyncableProvider({ name: 'campaign-device' })
 * export class CampaignDeviceSyncProvider implements ISyncableProvider {
 *     async execute(entity: SyncableModel): Promise<boolean> {
 *         // lógica de sincronização
 *         return true;
 *     }
 * }
 * ```
 *
 * @example
 * Com binding automático de entidade:
 * ```typescript
 * @Injectable()
 * @SyncableProvider({
 *   name: 'sync-api-user',
 *   entityBinding: {
 *     entity: IntegrationUserEntity,
 *     events: ['onCreate', 'onUpdate'],
 *     enabled: true,
 *   },
 * })
 * export class SyncApiUserProvider implements ISyncableProvider {
 *     async execute(entity: SyncableModel): Promise<boolean> {
 *         // lógica de sincronização
 *         return true;
 *     }
 * }
 * ```
 */
export const SyncableProvider = (options: SyncableProviderOptions) => {
    // Registra options no registry global (disponível para processor e cron)
    SYNCABLE_PROVIDER_OPTIONS.set(options.name, options);

    // Se tem entityBinding habilitado, registra no registry global
    if (options.entityBinding?.enabled) {
        const binding = options.entityBinding;
        const entity = binding.entity;

        // Aplica defaults
        const config: SyncableEntityBinding = {
            ...binding,
            idField: binding.idField ?? 'id',
            events: binding.events ?? ['onCreate'],
        };

        // Adiciona ao registry
        const existing = SYNCABLE_ENTITY_BINDINGS.get(entity) || [];
        existing.push({ serviceName: options.name, config });
        SYNCABLE_ENTITY_BINDINGS.set(entity, existing);
    }

    return SetMetadata(SYNCABLE_PROVIDER_METADATA, options);
};

/**
 * Helper para obter as options de um provider pelo nome
 */
export function getProviderOptions(name: string): SyncableProviderOptions | undefined {
    return SYNCABLE_PROVIDER_OPTIONS.get(name);
}

/**
 * Helper para obter todos os bindings de uma entidade
 */
export function getEntityBindings(
    entity: Function,
): { serviceName: string; config: SyncableEntityBinding }[] {
    return SYNCABLE_ENTITY_BINDINGS.get(entity) || [];
}

/**
 * Helper para verificar se uma entidade tem bindings registrados
 */
export function hasEntityBindings(entity: Function): boolean {
    return SYNCABLE_ENTITY_BINDINGS.has(entity);
}

/**
 * Helper para obter todas as entidades com bindings
 */
export function getAllBoundEntities(): Function[] {
    return Array.from(SYNCABLE_ENTITY_BINDINGS.keys());
}
