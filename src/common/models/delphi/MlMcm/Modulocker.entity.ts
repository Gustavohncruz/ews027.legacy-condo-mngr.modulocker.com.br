import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { ModulockerInterface } from "./Modulocker.interface";

@Entity({
    name: 'MLMCM'
})
export class Modulocker implements ModulockerInterface{   
    
    @PrimaryGeneratedColumn({
        type: 'int',
        name: 'IDMCM'
    })
    idMcm: number;

    @Column({
        type: 'int',
        name: 'IDENDERECO'
    })
    idEndereco: number;
    
    @Column({
        type: 'varchar',
        name: 'SNMCM'
    })
    snMcm: string;
        
    @Column({
        type: 'datetime',
        name: 'DHINSTALACAO'
    })
    dhInstalacao: Date;
   
    @Column({
        type: 'datetime',
        name: 'DHATIVACAO'
    })
    dhAtivacao: Date;
    
    @Column({
        type: 'datetime',
        name: 'DHDESINSTALACAO'
    })
    dhDesinstalacao: Date;
        
    @Column({
        type: 'varchar',
        name: 'DSMCM'
    })
    dsMcm: string;
        
    @Column({
        type: 'varchar',
        name: 'CONNID'
    })
    connId: string;
    
    @Column({
        type: 'varchar',
        name: 'IP'
    })
    ip: string;

    @Column({
        type: 'int',
        name: 'IDINSTALL'
    })
    idInstall: number;
   
    @Column({
        type: 'int',
        name: 'STMCM'
    })
    stMcm: number;

    @Column({
        type: 'int',
        name: 'CAHTAVALIDITYMIN'
    })
    cahtaValidityMin: number;
    
    @Column({
        type: 'varchar',
        name: 'UUIDMCM'
    })
    uuidMcm: string;

    @Column({
        type: 'int',
        name: 'APROVACAOAUTOMATICA'
    })
    aprovacaoAutomatica: number;
    
    @Column({
        type: 'int',
        name: 'ISBROKER_MODULOCKER'
    })
    isBrokerModulocker: number;

    @Column({
        type: 'int',
        name: 'FLBLOCKCADEIRANTE'
    })
    flBlockCadeirante: number;

    @Column({
        type: 'int',
        name: 'PROTOBUFFER'
    })
    protoBuffer: number;

    @Column({
        type: 'int',
        name: 'MANAGEMENTNODEJS'
    })
    managementnodejs: number;
}
