import { MlUfInterface } from "src/components/ec010.types.modulocker.com.br/legacy-modulocker/ml-endereco/ml-endereco.interface";
import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({
    name: 'MLUF'
})
export class MlUfModel implements MlUfInterface {
    
    @PrimaryGeneratedColumn({
        type: 'int',
        name: 'IDUF'
    })
    idUf: number;

    @Column({
        type: 'varchar',
        name: 'UF'
    })
    uf: string;

    @Column({
        type: 'varchar',
        name: 'DSUF'
    })
    dsUf: string;
}