import { ISyncControl, SyncWorkerState } from 'src/components/ec001.base-entities.modulocker.com.br/sync-control/interface/sync-control.interface';
import { SystemBaseEntity } from '../baseEntity/baseEntity.entity';
export declare abstract class SynchControllModel extends SystemBaseEntity implements ISyncControl {
    lastTouch: Date;
    counter: number;
    syncState: SyncWorkerState;
    abstract getModulockers(): any[];
    abstract getData(): any;
}
