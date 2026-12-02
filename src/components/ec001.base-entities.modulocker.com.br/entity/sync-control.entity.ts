import { ISyncControl, SyncWorkerState } from 'src/components/ec001.base-entities.modulocker.com.br/sync-control/interface/sync-control.interface';
import { Column } from 'typeorm';
import { SystemBaseEntity } from '../baseEntity/baseEntity.entity';

export abstract class SynchControllModel extends SystemBaseEntity implements ISyncControl{

    @Column({
       type: 'timestamptz',
       default: new Date()
    })
    lastTouch: Date;

    @Column({
        type: 'smallint',
        default: 0
    })  
    counter: number;

    @Column({
        type: 'enum',
        enum: SyncWorkerState,
        default: SyncWorkerState.notSynched
    })
    syncState: SyncWorkerState;
    
    /**
     *  @brief lista de Modulockers que receberão a notificação
     */
    abstract getModulockers(): any[];

    /**
     *  @brief Dados que serão enviados ao Modulocker
     */
    abstract getData(): any;
}