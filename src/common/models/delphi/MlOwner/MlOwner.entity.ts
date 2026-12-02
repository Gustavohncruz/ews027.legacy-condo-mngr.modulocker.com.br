import { Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { MlOwnerInterface } from "./MlOwner.interface";
import { MlEnderecoModel } from "../MlEndereco/MlEndereco.entity";

@Entity({
    name: 'MLOWNER'
})
export class MlOwner implements MlOwnerInterface  {     
    @PrimaryGeneratedColumn({
        type: 'bigint',
        name: 'IDOWNER'   
    })
    idOwner: number;
    
    @Column({ 
        type: 'varchar', 
        name: 'RAZAOSOCIAL'
    })    
    razaoSocial: string;
    
    @Column({ 
        type: 'varchar', 
        name: 'CNPJ'
    })    
    cnpj: string;

    @Column({ 
        type: 'bigint', 
        name: 'IDENDERECO'
    })    
    idEndereco: number;
        
        
    @OneToOne(() => MlEnderecoModel)
    @JoinColumn({ name: 'IDENDERECO' })
    endereco: MlEnderecoModel;

    serialize() {
        return this;
    }
}