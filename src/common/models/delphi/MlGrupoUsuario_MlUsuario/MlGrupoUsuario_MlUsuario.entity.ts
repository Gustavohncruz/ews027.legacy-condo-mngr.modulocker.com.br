import { Column, Entity, Generated, PrimaryColumn } from "typeorm";
import { MlGrupoUsuario_MlUsuarioInterface } from "./MlGrupoUsuario_MlUsuario.interface";

@Entity({
    name: 'MLGRUPOUSUARIO_MLUSUARIO'
})
export class MlGrupoUsuario_MlUsuario implements MlGrupoUsuario_MlUsuarioInterface{

    @PrimaryColumn({
        type: 'int',
        name: 'IDGRUPOUSUARIO'
    })
    idGrupoUsuario: number;
    
    @PrimaryColumn({
        type: 'int',
        name: 'IDUSUARIO'
    })
    idUsuario: number;

    @Column({
        type: 'int',
        name: 'FLUSERADM'
    })
    flUserAdm: number;

    @Column({
        type: 'int',
        name: 'IDPERFILUSUARIO'
    })
    idPerfilUsuario: number;

    @Column({
        type: 'int',
        name: 'STUSUARIO'
    })
    stUsuario: number;

    @Column({
        type: 'varchar',
        name: 'UUIDUSUARIOMCM'
    })
    @Generated('uuid')
    uuidUsuarioMcm: string;
    
    @Column({
        type: 'int',
        name: 'IDTIPONOTIFICACAO'
    })
    idTipoNotificacao: number;

    @Column({
        type: 'datetime',
        name: 'DHDELETE'
    })
    dhDelete: Date;

    @Column({
        type: 'datetime',
        name: 'DHINSERT'
    })
    dhInsert: Date;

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
    dtLog: Date;

    @Column({
        type: 'int',
        name: 'FLMANAGEMENTAPP'
    })
    flManagementApp: number;

}