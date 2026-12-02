import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";
import { MlTransacaoInterface } from "./MlTransacao.interface";

@Entity({
    name: 'MLTRANSACAO'
})
export class MlTransacao implements MlTransacaoInterface{
    @PrimaryGeneratedColumn({
        type: 'int',
        name: 'IDTRANSACAO'
    })
    idTransacao: number;

    @Column({
        type: 'int',
        name: 'IDUSUARIOSOURCE',
        nullable: true
    })
    idUsuarioSource: number;

    @Column({
        type: 'int',
        name: 'IDUSUARIODEST',
        nullable: true
    })
    idUsuarioDest: number;

    @Column({
        type: 'datetime',
        name: 'DHTRANSACAO',
        nullable: true
    })
    dhTransacao: Date;

    @Column({
        type: 'int',
        name: 'TPTRANSACAO',
        nullable: true
    })
    tpTransacao: number;

    @Column({
        type: 'int',
        name: 'FORMAENVIO',
        nullable: true,
        default: 0
    })
    formaEnvio: number;

    @Column({
        type: 'int',
        name: 'FORMARETIRADA',
        nullable: true,
        default: 0
    })
    formaRetirada: number;

    @Column({
        type: 'int',
        name: 'ORIGEM',
        nullable: true,
        default: 0
    })
    origem: number;

    @Column({
        type: 'int',
        name: 'STTRANSACAO',
        nullable: true,
        default: 0
    })
    stTransacao: number;

    @Column({
        type: 'varchar',
        length: 50,
        name: 'PSW',
        nullable: true
    })
    psw: string;

    @Column({
        type: 'datetime',
        name: 'DHCOMM',
        nullable: true
    })
    dhComm: Date;

    @Column({
        type: 'varchar',
        length: 50,
        name: 'COMPROVANTE',
        nullable: true
    })
    comprovante: string;

    @Column({
        type: 'datetime',
        name: 'DTSTTRANSACAO',
        nullable: true
    })
    dtStTransacao: Date;

    @Column({
        type: 'uniqueidentifier',
        name: 'UUIDTRANSACAO',
        nullable: true
    })
    uuidTransacao: string;

    @Column({
        type: 'int',
        name: 'ENTREGADOR',
        nullable: true
    })
    entregador: number;

    @Column({
        type: 'int',
        name: 'DELIVERYMODE',
        nullable: true
    })
    deliveryMode: number;

    @Column({
        type: 'int',
        name: 'FLGNOTIF',
        nullable: true,
        default: 0
    })
    flgNotif: number;

    @Column({
        type: 'datetime',
        name: 'DHVALIDITY',
        nullable: true,
        default: 0
    })
    dhValidity: Date;

    @Column({
        type: 'varchar',
        name: 'OBS',
        length: 30,
        nullable: true
    })
    obs?: string;
}