import { Column, Entity, JoinColumn, PrimaryColumn, PrimaryGeneratedColumn } from "typeorm";
import { MlUsuarioMlEnderecoInterface } from "./MlUsuarioMlEndereco.interface";

@Entity({
    name: 'MLUSUARIO_MLENDERECO'
})
export class MlUsuarioMlEndereco implements MlUsuarioMlEnderecoInterface{

    @PrimaryColumn({
        type: 'int',
        name: 'IDENDERECO'
    })
    idEndereco: number;
    
    @PrimaryColumn({
        type: 'int',
        name: 'IDUSUARIO'
    })
    idUsuario: number;

    @PrimaryColumn({
        type: 'int',
        name: 'IDMCM'
    })
    idMcm: number;

    @Column({
        type: 'varchar',
        name: 'UUIDENDERECODUSUARIOMCM'
    })
    uuidEnderecoDUsuarioMcm: string;

    serialize() {
        return this;
    }
}