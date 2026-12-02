import { Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryColumn, PrimaryGeneratedColumn } from "typeorm";
import { MlOwnerUnidadeLogicaInterface } from "./MlOwnerUnidadeLogica.interface";

@Entity({
    name: 'MLOWNER_MLUNIDADELOGICA'
})
export class MlOwnerUnidadeLogica implements MlOwnerUnidadeLogicaInterface  {     
    
    @PrimaryColumn({
        type: 'bigint',
        name: 'IDOWNER'   
    })
    idOwner: number;
    
    @PrimaryColumn({ 
        type: 'int', 
        name: 'IDUNIDADELOGICA'
    })    
    idUnidadeLogica: number;

    serialize() {
        return this;
    }
}