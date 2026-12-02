import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { MlModuleInterface } from "./MlModule.interface";

@Entity({
    name: 'MLMODULE'
})
export class MlModule implements MlModuleInterface{   
    
    @PrimaryGeneratedColumn({
        type: 'int',
        name: 'IDMODULE'
    })
    idModule: number;
    
    @Column({
        type: 'int',
        name: 'IDMCM'
    })
    idMcm: number;
    
    @Column({
        type: 'int',
        name: 'NRORDER'
    })
    nrOrder: number;
        
    @Column({
        type: 'varchar',
        name: 'DSMODULE'
    })
    dsModule: string;
       
    @Column({
        type: 'varchar',
        name: 'OBS'
    })
    obs: string;
        
    @Column({
        type: 'varchar',
        name: 'SNMODULE'
    })
    snModule: string;

    @Column({
        type: 'int',
        name: 'IDTEMPLATEBOX'
    })
    idTemplateBox: number;

    @Column({
        type: 'int',
        name: 'BRIDGEUID'
    })
    bridgeUid: number;

    @Column({
        type: 'int',
        name: 'BRIDGEADDR'
    })
    bridgeAddr: number;

    @Column({
        type: 'int',
        name: 'STMLMODULE'
    })
    stMlModule: number;
        
}
