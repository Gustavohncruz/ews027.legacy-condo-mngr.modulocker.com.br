import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";
import { MlCredencialInterface } from "./MlCredencial.interface";

@Entity({
    name: 'MLCREDENCIAL'
})
export class MlCredencial implements MlCredencialInterface{
    @PrimaryGeneratedColumn({
        type: 'int',
        name: 'IDCREDENCIAL'
    })
    idCredencial: number;

    @Column({
        type: 'int',
        name: 'IDTRANSACAO'
    })
    idTransacao: number;

    @Column({
        type: 'int',
        name: 'IDUSUARIO'
    })
    idUsuario: number;

    @Column({
        type: 'varchar',
        length: 500,
        name: 'QRCODE',
        nullable: true
    })
    qrCode: string;

    @Column({
        type: 'varchar',
        length: 300,
        name: 'PSW',
        nullable: true
    })
    psw: string;
}