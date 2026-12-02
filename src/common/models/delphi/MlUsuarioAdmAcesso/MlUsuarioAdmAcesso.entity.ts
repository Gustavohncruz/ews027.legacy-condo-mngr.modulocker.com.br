import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { MlUsuarioAdmAcessoInterface } from "./MlUsuarioAdmAcesso.interface";

@Entity({
    name: 'MLUSUARIOADMACESSO'
})
export class MlUsuarioAdmAcesso implements MlUsuarioAdmAcessoInterface{   
    
    @PrimaryGeneratedColumn({
        type: 'int',
        name: 'IDUSUARIOADMACESSO'
    })
    idUsuarioAdmAcesso: number;

    @Column({
        type: 'int',
        name: 'IDUSUARIO'
    })
    idUsuario: number;       
        
    @Column({
        type: 'int',
        name: 'IDGRUPOUSUARIO'
    })
    idGrupoUsuario: number;
       
    @Column({
        type: 'varchar',
        name: 'DIASEMANA'
    })
    diaSemana: string;
        
    @Column({
        type: 'varchar',
        name: 'INICIO'
    })
    inicio: string;
     
    @Column({
        type: 'varchar',
        name: 'FIM'
    })
    fim: string;

    serialize() {
        return this;
    }
}
