import { MlCidadeInterface } from "src/components/ec010.types.modulocker.com.br/legacy-modulocker/ml-endereco/ml-endereco.interface";
import { MlUfModel } from "./MlUf.entity";
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";

@Entity({
    name: 'MLCIDADE'
})
export class MlCidadeModel implements MlCidadeInterface {
    
    @PrimaryGeneratedColumn({
        type: 'int',
        name: 'IDCIDADE'
    })
    idCidade: number;
    
    @Column({
        type: 'varchar',
        name: 'DSCIDADE'
    })
    dsCidade: string;

    @Column({
        type: 'varchar',
        name: 'CODCIDADE'
    })
    codCidade: string;

    @Column({
        type: 'int',
        name: 'IDFUSOHORARIO'
    })
    idFusoHorario: number;

    @ManyToOne(() => MlUfModel)
    @JoinColumn({ name: 'IDUF' })
    uf: MlUfModel;
}