import { SyncableState, SynchableInterface } from './syncable.interface';
import { SystemBaseEntityFull } from 'src/components/ec018.query-filter.modulocker.com.br/entity/filter.entity';
export declare class SyncableModel extends SystemBaseEntityFull implements SynchableInterface {
    synchState: SyncableState;
    attempts: number;
    nextSynchAttemp: Date;
    entityId: string;
    service: string;
}
