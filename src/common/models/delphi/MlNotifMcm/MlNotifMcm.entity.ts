import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { MlNotifMcmInterface } from "./MlNotifMcm.interface";
import { MlBox } from "../MlBox/MlBox.entity";
import { MlMcm } from "../MlMcm/MlMcm.entity";
import { Modulocker } from "../MlMcm/Modulocker.entity";

@Entity({
    name: 'MLNOTIFMCM'
})
export class MlNotifMcm implements MlNotifMcmInterface {

    @PrimaryGeneratedColumn({
        type: 'int',
        name: 'IDNOTIFMCM'
    })
    idNotifMcm: number;

    @Column({
        type: 'datetime',
        name: 'DTNOTIF',
        nullable: true
    })
    dtNotif: Date;

    @Column({
        type: 'int',
        name: 'TPNOTIF',
        nullable: true
    })
    tpNotif: number;

    @Column({
        type: 'int',
        name: 'TGNOTIF',
        nullable: true
    })
    tgNotif: number;

    @Column({
        type: 'int',
        name: 'CDNOTIF',
        nullable: true
    })
    cdNotif: number;    

    @Column({
        type: 'varchar',
        length: 300,
        name: 'MSG',
        nullable: true
    })
    msg: string;

    @Column({
        type: 'datetime',
        name: 'DTCOMM',
        nullable: true
    })
    dtComm: Date;    

    @Column({
        type: 'int',
        name: 'ARGNOTIF',
        nullable: true
    })
    argNotif: number;

    @Column({
        type: 'varchar',
        name: 'OBJ',
        nullable: true
    })
    obj: string;
    
    @ManyToOne(() => MlBox, (box) => box.idBox)
    @JoinColumn({ name: 'IDBOX' })
    box: MlBox;

    @ManyToOne(() => Modulocker, (mcm) => mcm.idMcm)
    @JoinColumn({ name: 'IDMCM' })
    mcm: Modulocker;
}