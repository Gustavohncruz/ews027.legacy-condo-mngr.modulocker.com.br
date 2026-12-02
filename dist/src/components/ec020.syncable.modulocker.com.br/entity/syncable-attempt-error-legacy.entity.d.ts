import { SystemBaseEntityLegacyFull } from 'src/components/ec018.query-filter.modulocker.com.br/entity/filter-legacy.entity';
import { SyncableLegacyModel } from './syncable-legacy.entity';
export declare class SyncableAttemptErrorLegacyModel extends SystemBaseEntityLegacyFull {
    syncableId: string;
    attempt: number;
    service: string;
    entityId: string;
    errorMessage: string;
    entitySnapshot: Record<string, any>;
    executedAt: Date;
    durationMs: number;
    syncable: SyncableLegacyModel;
}
