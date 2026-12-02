import { Column, Entity, JoinColumn, PrimaryGeneratedColumn } from "typeorm";
import { MlGrupoUsuarioBackOfficeInterface } from "./MlGrupoUsuarioBackOffice.interface";

@Entity({
    name: 'MLGRUPOUSUARIOBACKOFFICE'
})
export class MlGrupoUsuarioBackOffice implements MlGrupoUsuarioBackOfficeInterface{

    @PrimaryGeneratedColumn({
        type: 'int',
        name: 'IDGRUPOUSUARIO'
    })
    idGrupoUsuario: number;
    
    @Column({
        type: 'int',
        name: 'IDPERMISSAOACESSO'
    })
    idPermissaoAcesso: number;

    @Column({
        type: 'varchar',
        name: 'DSGRUPO'
    })
    dsGrupo: string;

    @Column({
        type: 'int',
        name: 'IDUNIDADELOGICA'
    })
    idUnidadeLogica: number;

}