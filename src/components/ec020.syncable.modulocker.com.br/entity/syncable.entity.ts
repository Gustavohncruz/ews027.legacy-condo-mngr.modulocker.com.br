import { Column, Entity, Index } from 'typeorm';
import { SyncableState, SynchableInterface } from './syncable.interface';
import { SYNCABLE_TABLE_NAME } from '../syncable';
import { SystemBaseEntityFull } from 'src/components/ec018.query-filter.modulocker.com.br/entity/filter.entity';

@Entity({
    name: SYNCABLE_TABLE_NAME,
})
@Index(['entityId', 'service'], { unique: true })
@Index(['synchState', 'attempts', 'nextSynchAttemp'])
export class SyncableModel
    extends SystemBaseEntityFull
    implements SynchableInterface {
    @Column({
        type: 'enum',
        enum: SyncableState,
        enumName: 'syncable_state_enum',
        default: `'${SyncableState.NotSynched}'`,
    })
    synchState: SyncableState;

    @Column({
        type: 'smallint',
        nullable: false,
        default: 0,
    })
    attempts: number;

    @Column({
        type: 'timestamptz',
        nullable: false,
        default: 'NOW()',
    })
    nextSynchAttemp: Date;

    @Column({
        type: 'uuid',
        nullable: false,
    })
    entityId: string;

    @Column({
        type: 'varchar',
        nullable: false,
    })
    service: string;
}
