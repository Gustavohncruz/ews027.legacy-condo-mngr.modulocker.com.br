import { Repository, DataSource } from 'typeorm';
import { SyncableLegacyModel } from '../entity/syncable-legacy.entity';
export declare class SyncableHelper {
    private readonly synchRepo;
    private readonly dataSource;
    constructor(synchRepo: Repository<SyncableLegacyModel>, dataSource: DataSource);
    release(entityId: string, serviceName?: string): Promise<boolean>;
    creator(entityId: string, serviceName: string): Promise<SyncableLegacyModel>;
}
