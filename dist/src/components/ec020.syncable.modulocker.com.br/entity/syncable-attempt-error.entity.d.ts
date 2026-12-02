import { SystemBaseEntityFull } from 'src/components/ec018.query-filter.modulocker.com.br/entity/filter.entity';
import { SyncableModel } from './syncable.entity';
export declare class SyncableAttemptErrorModel extends SystemBaseEntityFull {
    syncableId: string;
    attempt: number;
    service: string;
    entityId: string;
    errorMessage: string;
    entitySnapshot: Record<string, any>;
    executedAt: Date;
    durationMs: number;
    syncable: SyncableModel;
}
