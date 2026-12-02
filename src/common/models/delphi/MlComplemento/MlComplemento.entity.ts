import { Column, Entity, PrimaryGeneratedColumn, OneToOne, JoinColumn, Generated } from "typeorm";
import { MlComplementoInterface } from "./MlComplemento.interface";
import { MlEnderecoModel } from "../MlEndereco/MlEndereco.entity";
import { MlTipoComplemento } from "../MlTipoComplemento/MlTipoComplemento.entity";

@Entity({
    name: 'MLCOMPLEMENTO'
})
export class MlComplemento implements MlComplementoInterface {

    @PrimaryGeneratedColumn({
        type: 'bigint',
        name: 'IDCOMPLEMENTO'   
    })
    idComplemento: number;

    @Column({ 
        type: 'varchar', 
        name: 'VLCOMPLEMENTO'
    })    
    vlComplemento: string;

    @Column({ 
        type: 'int', 
        name: 'ORDEM'
    })    
    ordem: number;

    @Column({ 
        type: 'varchar', 
        name: 'UUIDCOMPLEMENTO'
    })    
    @Generated('uuid')
    uuidComplemento: string;
    
    @OneToOne(() => MlTipoComplemento)    
    @JoinColumn({ name: 'IDTIPOCOMPLEMENTO' })
    idTipoComplemento: MlTipoComplemento;
    
    @OneToOne(() => MlEnderecoModel)
    @JoinColumn({ name: 'IDENDERECO' })
    idEndereco: MlEnderecoModel;

    serialize() {
        return this;
    }
}