import { MlCidadeModel } from "./MlCidade.entity";
import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { MlMcm } from "../MlMcm/MlMcm.entity";
import { MlEnderecoInterface } from "src/components/ec010.types.modulocker.com.br/legacy-modulocker/ml-endereco/ml-endereco.interface";
import { MlMcmComplementoPadrao } from "../MlMcmComplementoPadrao/MlMcmComplementoPadrao.entity";
import { Matches } from "class-validator";

@Entity({
    name: 'MLENDERECO'
})
export class MlEnderecoModel implements MlEnderecoInterface {

    @PrimaryGeneratedColumn({
        type: 'int',
        name: 'IDENDERECO'
    })
    idEndereco: number;

    @Column({
        type: 'varchar',
        name: 'LOGRADOURO'
    })
    logradouro: string;

    @Column({
        type: 'varchar',
        name: 'NUMERO'
    })
    numero: string;

    @Column({
        type: 'varchar',
        name: 'COMPLEMENTO'
    })
    complemento: string;

    @Column({
        type: 'varchar',
        name: 'BAIRRO'
    })
    bairro: string;

    @Column({
        type: 'varchar',
        name: 'CEP'
    })    
    cep: string;

    @OneToMany(() => MlMcm, (mlMcm) => mlMcm.endereco)
    mlMcm: MlMcm[];

    @OneToMany(() => MlMcmComplementoPadrao, (complementoPadrao) => complementoPadrao.endereco)
    mlMcmComplementosPadrao: MlMcmComplementoPadrao[];
    
    @ManyToOne(() => MlCidadeModel)
    @JoinColumn({ name: 'IDCIDADE' })
    cidade: MlCidadeModel;
}