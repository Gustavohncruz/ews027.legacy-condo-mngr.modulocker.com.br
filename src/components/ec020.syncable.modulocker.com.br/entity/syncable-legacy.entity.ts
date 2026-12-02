import { Column, Entity, Index } from 'typeorm';
import { SyncableState, SynchableInterface } from './syncable.interface';
import { SYNCABLE_TABLE_NAME } from '../syncable';
import { SystemBaseEntityLegacyFull } from 'src/components/ec018.query-filter.modulocker.com.br/entity/filter-legacy.entity';

@Entity({
    name: SYNCABLE_TABLE_NAME,
})

@Index('UQ_Filtered_Syncable_Pending', ['entityId', 'service'], { 
    unique: true, 
    where: "synchState IN ('NotSynched', 'RunningSynch', 'ScheduledToRetry')" 
})
@Index('IDX_tbl_900_syncable_dispatch', ['synchState', 'attempts', 'nextSynchAttemp'])
export class SyncableLegacyModel
    extends SystemBaseEntityLegacyFull
    implements SynchableInterface {    
    
    @Column({
        type: 'varchar', 
        length: 20,
        default: SyncableState.NotSynched,
    })
    synchState: SyncableState;

    @Column({
        type: 'smallint',
        nullable: false,
        default: 0,
    })
    attempts: number;
    
    @Column({
        type: 'datetimeoffset',
        nullable: false,
        default: () => 'SYSDATETIMEOFFSET()',
    })
    nextSynchAttemp: Date;

    @Column({
        type: 'uniqueidentifier',
        nullable: false,
    })
    entityId: string;

    @Column({
        type: 'varchar',
        length: 255,
        nullable: false,
    })
    service: string;
}