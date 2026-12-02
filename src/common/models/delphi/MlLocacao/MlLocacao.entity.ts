import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";
import { MlLocacaoInterface } from "./MlLocacao.interface";

@Entity({
    name: 'MLLOCACAO'
})
export class MlLocacao implements MlLocacaoInterface{
    @PrimaryGeneratedColumn({
        type: 'int',
        name: 'IDLOCACAO'
    })
    idLocacao: number;

    @Column({
        type: 'int',
        name: 'IDTRANSACAO'
    })
    idTransacao: number;

    @Column({
        type: 'int',
        name: 'IDBOX'
    })
    idBox: number;

    @Column({
        type: 'datetime',
        name: 'DHINICIO',
        nullable: true
    })
    dhInicio: Date;

    @Column({
        type: 'datetime',
        name: 'DHFIM',
        nullable: true
    })
    dhFim: Date;

    @Column({
        type: 'varchar',
        length: 500,
        name: 'QRCODE',
        nullable: true
    })
    qrCode: string;

    @Column({
        type: 'int',
        name: 'IDMCM',
        nullable: true
    })
    idMcm: number;

    @Column({
        type: 'datetime',
        name: 'DHINICIOCOMM',
        nullable: true
    })
    dhInicioComm: Date;

    @Column({
        type: 'datetime',
        name: 'DHFIMCOMM',
        nullable: true
    })
    dhFimComm: Date;
}