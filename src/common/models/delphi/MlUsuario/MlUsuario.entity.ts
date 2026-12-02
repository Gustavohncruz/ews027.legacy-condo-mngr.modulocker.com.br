import { Column, Entity, Generated, JoinColumn, PrimaryGeneratedColumn } from "typeorm";
import { MlUsuarioInterface } from "./MlUsuario.interface";

@Entity({
    name: 'MLUSUARIO'
})
export class MlUsuario implements MlUsuarioInterface{

    @PrimaryGeneratedColumn({
        type: 'int',
        name: 'IDUSUARIO'
    })
    idUsuario: number;
    
    @Column({
        type: 'varchar',
        name: 'NMUSUARIO'
    })
    nmUsuario: string;

    @Column({
        type: 'varchar',
        name: 'CPF'
    })
    cpf: string;

    @Column({
        type: 'varchar',
        name: 'TELEFONE'
    })
    telefone: string;

    @Column({
        type: 'varchar',
        name: 'EMAIL'
    })
    email: string;

    @Column({
        type: 'varchar',
        name: 'TOKEN'
    })
    token: string;

    @Column({
        type: 'varchar',
        name: 'OBS'
    })
    obs: string;

    @Column({
        type: 'varchar',
        name: 'LOGIN'
    })
    login: string;

    @Column({
        type: 'varchar',
        name: 'SENHA'
    })
    senha: string;

    @Column({
        type: 'varchar',
        name: 'SMSTOKEN'
    })
    smsToken: string;

    @Column({
        type: 'varchar',
        name: 'SYSTEMOP'
    })
    systemOp: string;

    @Column({
        type: 'varchar',
        name: 'VERSIONOP'
    })
    versionOp: string;

    @Column({
        type: 'int',
        name: 'STUSUARIO'
    })
    stUsuario: number;

    @Column({
        type: 'datetime',
        name: 'DTUPDATE'
    })
    dtUpdate: Date;

    @Column({
        type: 'varchar',
        name: 'GUID'
    })
    guid: string;

    @Column({
        type: 'int',
        name: 'FLCADEIRANTE'
    })
    flCadeirante: number;

    @Column({
        type: 'varchar',
        name: 'NICKNAME'
    })
    nickName: string;

    @Column({
        type: 'varchar',
        name: 'ADDTOKEN'
    })
    addToken: string;

    @Column({
        type: 'datetime',
        name: 'DTTOKEN'
    })
    dtToken: Date;

    @Column({
        type: 'int',
        name: 'IDPARENTUSER'
    })
    idParentUser: number;

    @Column({
        type: 'int',
        name: 'FLRECEIVEINCOMMONBOXES'
    })
    flReceiveInCommOnBoxes: number;

    @Column({
        type: 'int',
        name: 'IDPARENTMCM'
    })
    idParentMcm: number;

    @Column({
        type: 'datetime',
        name: 'DTATIVACAO'
    })
    dtAtivacao: Date;

    @Column({
        type: 'int',
        name: 'IDSTAPP'
    })
    idStApp: number;

    @Column({
        type: 'varchar',
        name: 'UUIDUSUARIO'
    })
    @Generated('uuid')
    uuidUsuario: string;
    
    @Column({
        type: 'varchar',
        name: 'TOKENEMERGENCIAL'
    })
    tokenEmergencial: string;

    @Column({
        type: 'varchar',
        name: 'APPVERSION'
    })
    appVersion: string;

    @Column({
        type: 'int',
        name: 'NOTIFYWPP'
    })
    notifyWpp: number;

    @Column({
        type: 'int',
        name: 'UPDATEPSW'
    })
    updatePsw: number;

    @Column({
        type: 'varchar',
        name: 'COMPLEMENTO'
    })
    complemento: string;

    @Column({
        type: 'int',
        name: 'IDREST'
    })
    idRest: number;

    @Column({
        type: 'int',
        name: 'IDUSUARIOREST'
    })
    idUsuarioRest: number;

    @Column({
        type: 'datetime',
        name: 'DTLOG'
    })
    dtLog: number;

    @Column({
        type: 'int',
        name: 'MANAGEMENTNODEJS'
    })
    managementnodejs?: number;

    @Column({
        type: 'int',
        name: 'SYNCNODEJS'
    })
    syncNodeJs?: number;
    
}