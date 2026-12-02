import { Column, Entity, PrimaryColumn, ManyToOne, JoinColumn} from "typeorm";
import { MlParameInterface } from "./MlParame.interface";

@Entity({
    name: 'MLPARAME'
})
export class MlParame implements MlParameInterface {

    @PrimaryColumn({ 
        type: 'varchar', 
        name: 'CHAVE'
    })  
    chave: string;

    @PrimaryColumn({ 
        type: 'varchar', 
        name: 'VALOR'
    })    
    valor: string;

    serialize() {
        return this;
    }
}