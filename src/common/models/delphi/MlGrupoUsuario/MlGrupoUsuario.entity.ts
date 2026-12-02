import { Column, Entity, JoinColumn, PrimaryGeneratedColumn } from "typeorm";
import { MlGrupoUsuarioInterface } from "./MlGrupoUsuario.interface";

@Entity({
    name: 'MLGRUPOUSUARIO'
})
export class MlGrupoUsuario implements MlGrupoUsuarioInterface{

    @PrimaryGeneratedColumn({
        type: 'int',
        name: 'IDGRUPOUSUARIO'
    })
    idGrupoUsuario: number;
    
    @Column({
        type: 'int',
        name: 'IDOWNER'
    })
    idOwner: number;

    @Column({
        type: 'varchar',
        name: 'DSGRUPOUSUARIO'
    })
    dsGrupoUsuario: string;

    @Column({
        type: 'int',
        name: 'IDUNIDADELOGICA'
    })
    idUnidadeLogica: number;

}