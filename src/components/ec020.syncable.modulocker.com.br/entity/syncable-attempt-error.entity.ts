import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { SYNCABLE_ATTEMPT_ERRORS_TABLE_NAME } from '../syncable';
import { SystemBaseEntityFull } from 'src/components/ec018.query-filter.modulocker.com.br/entity/filter.entity';
import { SyncableModel } from './syncable.entity';

@Entity({
    name: SYNCABLE_ATTEMPT_ERRORS_TABLE_NAME,
})
@Index(['syncableId'])
@Index(['service', 'entityId'])
export class SyncableAttemptErrorModel extends SystemBaseEntityFull {
    @Column({
        type: 'uuid',
        nullable: false,
    })
    syncableId: string;

    @Column({
        type: 'smallint',
        nullable: false,
    })
    attempt: number;

    @Column({
        type: 'varchar',
        nullable: false,
    })
    service: string;

    @Column({
        type: 'uuid',
        nullable: false,
    })
    entityId: string;

    @Column({
        type: 'text',
        nullable: true,
    })
    errorMessage: string;

    @Column({
        type: 'jsonb',
        nullable: true,
    })
    entitySnapshot: Record<string, any>;

    @Column({
        type: 'timestamptz',
        nullable: false,
        default: () => 'now()',
    })
    executedAt: Date;

    @Column({
        type: 'int',
        nullable: true,
    })
    durationMs: number;

    @ManyToOne(() => SyncableModel, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'syncableId', referencedColumnName: 'id' })
    syncable: SyncableModel;
}
