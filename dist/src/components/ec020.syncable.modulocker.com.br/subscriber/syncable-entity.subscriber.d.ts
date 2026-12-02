import { DataSource, EntitySubscriberInterface, InsertEvent, UpdateEvent, RemoveEvent } from 'typeorm';
import { SyncableHelper } from '../helper/syncable.helper';
export declare class SyncableEntitySubscriber implements EntitySubscriberInterface {
    private readonly dataSource;
    private readonly syncableHelper;
    private readonly logger;
    constructor(dataSource: DataSource, syncableHelper: SyncableHelper);
    private hasBindings;
    private processEvent;
    afterInsert(event: InsertEvent<any>): Promise<void>;
    afterUpdate(event: UpdateEvent<any>): Promise<void>;
    afterRemove(event: RemoveEvent<any>): Promise<void>;
}
