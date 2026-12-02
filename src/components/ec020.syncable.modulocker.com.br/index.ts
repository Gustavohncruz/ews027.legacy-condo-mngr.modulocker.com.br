// Module
export { SyncableServiceModule } from './syncable.module';

// Config
export { SyncableConfig } from './config/syncable.config';

// Constants
export {
    SYNCABLE_RUNNER_QUEUE,
    SYNCABLE_MAX_ATTEMPTS,
    SYNCABLE_NEXT_TOUCH_MINUTES,
    SYNCABLE_MUTEX_NAME,
    SYNCABLE_TICK_INTERVAL,
    SYNCABLE_JOB_INITIAL_DELAY,
    SYNCABLE_NULL_UUID,
    SYNCABLE_TABLE_NAME,
    SYNCABLE_ATTEMPT_ERRORS_TABLE_NAME,
} from './syncable';

// Entity
export { SyncableModel } from './entity/syncable.entity';
export { SyncableAttemptErrorModel } from './entity/syncable-attempt-error.entity';
export { SyncableState } from './entity/syncable.interface';
export type { SynchableInterface, ISyncableResult } from './entity/syncable.interface';

export { SyncableLegacyModel } from './entity/syncable-legacy.entity';
export { SyncableAttemptErrorLegacyModel } from './entity/syncable-attempt-error-legacy.entity';

// Services
export { SyncableQueueService } from './service/syncable.service';
export type { SyncableAddInterface } from './service/syncable.service';
export { SyncableLock } from './service/syncable.lock';
export { SyncableProcessor } from './service/syncable.processor';
export { AdvisoryLockService } from './service/advisory-lock.service';

// Helper
export { SyncableHelper } from './helper/syncable.helper';

// Provider
export type { ISyncableProvider } from './provider/syncable-provider.interface';
export { SyncableDispatcher } from './provider/syncable-dispatcher.provider';

// Decorator
export {
    SyncableProvider,
    SYNCABLE_PROVIDER_METADATA,
    SYNCABLE_ENTITY_BINDINGS,
    SYNCABLE_PROVIDER_OPTIONS,
    getEntityBindings,
    hasEntityBindings,
    getAllBoundEntities,
    getProviderOptions,
} from './decorator/syncable-provider.decorator';
export type {
    SyncableProviderOptions,
    SyncableEntityBinding,
    SyncableEntityEvent,
} from './decorator/syncable-provider.decorator';

// Subscriber
export { SyncableEntitySubscriber } from './subscriber/syncable-entity.subscriber';
