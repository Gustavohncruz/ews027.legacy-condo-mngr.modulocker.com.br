import { SyncableLegacyModel } from '../entity/syncable-legacy.entity';
import { SyncableModel } from '../entity/syncable.entity';
import { ISyncableResult } from '../entity/syncable.interface';

export interface ISyncableProvider {
    execute(entity: SyncableLegacyModel): Promise<boolean | ISyncableResult>;
    onExhausted?(entity: SyncableModel): Promise<void>;
}
