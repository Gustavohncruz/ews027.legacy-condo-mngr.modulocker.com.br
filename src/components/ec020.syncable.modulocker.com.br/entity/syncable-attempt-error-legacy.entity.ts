import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { SYNCABLE_ATTEMPT_ERRORS_TABLE_NAME } from '../syncable';
import { SystemBaseEntityLegacyFull } from 'src/components/ec018.query-filter.modulocker.com.br/entity/filter-legacy.entity';
import { SyncableLegacyModel } from './syncable-legacy.entity';

@Entity({
    name: SYNCABLE_ATTEMPT_ERRORS_TABLE_NAME,
})
@Index(['syncableId'])
@Index(['service', 'entityId'])
export class SyncableAttemptErrorLegacyModel extends SystemBaseEntityLegacyFull {
    @Column({
        type: 'uniqueidentifier',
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
        type: 'uniqueidentifier',
        nullable: false,
    })
    entityId: string;

    @Column({
        type: 'nvarchar',
        length: 'MAX',
        nullable: true,
    })
    errorMessage: string;

    @Column({
        type: 'simple-json', 
        nullable: true,
    })
    entitySnapshot: Record<string, any>;

    @Column({
        type: 'datetimeoffset',
        nullable: false,
        default: () => 'CURRENT_TIMESTAMP', 
    })
    executedAt: Date;

    @Column({
        type: 'int',
        nullable: true,
    })
    durationMs: number;

    @ManyToOne(() => SyncableLegacyModel, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'syncableId', referencedColumnName: 'id' })
    syncable: SyncableLegacyModel;
}