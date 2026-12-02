import { SyncableState, SynchableInterface } from './syncable.interface';
import { SystemBaseEntityLegacyFull } from 'src/components/ec018.query-filter.modulocker.com.br/entity/filter-legacy.entity';
export declare class SyncableLegacyModel extends SystemBaseEntityLegacyFull implements SynchableInterface {
    synchState: SyncableState;
    attempts: number;
    nextSynchAttemp: Date;
    entityId: string;
    service: string;
}
