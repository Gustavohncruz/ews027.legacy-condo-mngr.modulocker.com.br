import { LegacyModulockerInterface } from "src/components/ec010.types.modulocker.com.br/legacy-modulocker/legacy-modulocker.interface";
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { MlEnderecoModel } from "../MlEndereco/MlEndereco.entity";
import { FilterAttribute } from "src/components/ec018.query-filter.modulocker.com.br/core/filter-attribute.decorator";
import { FilterOperatorsDef } from "src/components/ec018.query-filter.modulocker.com.br/core/filter-types";
import { MlInstall } from "../Condo/condo.entity";

@Entity({
    name: 'MLMCM'
})
export class MlMcm implements LegacyModulockerInterface{
    // Idx da tabela
    @FilterAttribute({
        name: 'idx',
        operators: [
            FilterOperatorsDef.eq, 
            FilterOperatorsDef.in
        ]
    })
    @PrimaryGeneratedColumn({
        type: 'int',
        name: 'IDMCM'
    })
    idMcm: number;
    // Serial number do Modulocker
    @FilterAttribute({
        name: 'serialNumber',
        operators: [
            FilterOperatorsDef.eq,
            FilterOperatorsDef.in
        ]
    })
    @Column({
        type: 'varchar',
        name: 'SNMCM'
    })
    snMcm: string;
    // Data de instalação     
    @Column({
        type: 'datetime',
        name: 'DHINSTALACAO'
    })
    installationDate: Date;
    // Data de ativação
    @Column({
        type: 'datetime',
        name: 'DHATIVACAO'
    })
    activationDate: Date;
    // Data de desinstalação
    @Column({
        type: 'datetime',
        name: 'DHDESINSTALACAO'
    })
    uninstallationDate: Date;
    // uuid
    @Column({
        type: 'varchar',
        name: 'UID'
    })
    uid: string;
    // seed
    @Column({
        type: 'varchar',
        name: 'SEED'
    })
    seed: string;
    //description mcm
    @Column({
        type: 'varchar',
        name: 'DSMCM'
    })
    descriptionMcm: string;
    // observation
    @Column({
        type: 'varchar',
        name: 'OBS'
    })
    observation: string;
    // connection id
    @Column({
        type: 'varchar',
        name: 'CONNID'
    })
    connectionId: string;
    // latitudade
    @Column({   
        type: 'float',
        name: 'LAT'
    })
    latitude: number;
    // longitide
    @Column({
        type: 'float',
        name: 'LON'
    })
    longitude: number;
    // ip address
    @Column({
        type: 'varchar',
        name: 'IP'
    })
    ipAddress: string;
    //
    @Column({
        type: 'int',
        name: 'STMCM'
    })
    stateMcm: number;

    @Column({
        type: 'int',
        name: 'ENABLEOFFLINEPICKUP'
    })
    enableOfflinePickup: number;

    @Column({
        type: 'int',
        name: 'CAHTAVALIDITYMIN'
    })
    validityMinutes: number;
    // id do node
    @FilterAttribute({
        name: 'id',
        operators: [
            FilterOperatorsDef.eq,
            FilterOperatorsDef.eq,
        ]
    })
    @Column({
        type: 'varchar',
        name: 'UUIDMCM'
    })
    uuidMcm: string;

    @Column({
        type: 'int',
        name: 'APROVACAOAUTOMATICA'
    })
    automaticApproval: number;

    @Column({
        type: 'int',
        name: 'ISUPGRADED'
    })
    isUpgraded: number;
    // label
    @FilterAttribute({
        name: 'labelmcm',
        operators:[
            FilterOperatorsDef.like,
            FilterOperatorsDef.eq
        ]
    })
    @Column({
        type: 'varchar',
        name: 'ETIQUETAMCM'
    })
    labelMcm: string;
    
    @Column({
        type: 'int',
        name: 'ISBROKER_MODULOCKER'
    })
    isBrokerModulocker: number;

    @Column({
        type: 'int',
        name: 'TECNOLOGIACOMUNICACAO'
    })
    communicationTechnology: number;

    @Column({
        type: 'varchar',
        name: 'VERSAOTABLET'
    })
    tabletVersion: string;

    @Column({
        type: 'int',
        name: 'FLBLOCKCADEIRANTE'
    })
    wheelchairBlockFlag: number;

    @ManyToOne(() => MlInstall, (condo) => condo.mcms)
    @JoinColumn({ name: 'IDINSTALL' })
    condo: MlInstall;

    @ManyToOne(() => MlEnderecoModel, (endereco) => endereco.mlMcm)
    @JoinColumn({ name: 'IDENDERECO'})
    endereco: MlEnderecoModel;
}
