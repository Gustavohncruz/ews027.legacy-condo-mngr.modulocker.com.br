import { Column, Entity, JoinColumn, PrimaryGeneratedColumn } from "typeorm";
import { MlTamanhoBoxInterface } from "./MlTamanhoBox.interface";

@Entity({
    name: 'MLTAMANHOBOX'
})
export class MlTamanhoBox implements MlTamanhoBoxInterface{
    @PrimaryGeneratedColumn({
        type: 'int',
        name: 'IDTAMANHOBOX'
    })
    idTamanhoBox: number;
    
    @Column({
        type: 'varchar',
        name: 'DESCRICAO'
    })
    descricao: string;

    @Column({
        type: 'int',
        name: 'ALTURA'
    })
    altura: number;

    @Column({
        type: 'int',
        name: 'LARGURA'
    })
    largura: number;

    @Column({
        type: 'int',
        name: 'PROFUNDIDADE'
    })
    profundidade: number;

    @Column({
        type: 'int',
        name: 'IDMLTIPOBOX'
    })
    idMlTipoBox: number;

    serialize() {
        return this;
    }

}