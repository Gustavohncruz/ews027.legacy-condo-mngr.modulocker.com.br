import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { MlEnderecoModel } from "../MlEndereco/MlEndereco.entity";
import { MlTipoComplemento } from "../MlTipoComplemento/MlTipoComplemento.entity";

@Entity({
    name: 'MLMCM_COMPLEMENTOPADRAO'
})
export class MlMcmComplementoPadrao {

    @PrimaryGeneratedColumn({
        type: 'int',
        name: 'IDMCM_COMPLEMENTOPADRAO'
    })
    idMcmComplementoPadrao: number;

    @Column({
        type: 'varchar',
        length: 50,
        name: 'VLCOMPLEMENTO'
    })
    value: string;

    @Column({
        type: 'int',
        name: 'SOMENTENUMERO',
        default: 0
    })
    somentoNumero: number;

    @Column({
        type: 'uniqueidentifier',
        name: 'UUIDMCM_COMPLEMENTOPADRAO',
        nullable: true
    })
    uuidMcmComplementoPadrao: string;

    @Column({
        type: 'int',
        nullable: true
    })
    ordem: number;

    @ManyToOne(() => MlEnderecoModel, (endereco) => endereco.mlMcm)
    @JoinColumn({ name: 'IDENDERECO' })
    endereco: MlEnderecoModel;

    @ManyToOne(() => MlTipoComplemento)
    @JoinColumn({ name: 'IDTIPOCOMPLEMENTO' })
    tipoComplemento: MlTipoComplemento
}