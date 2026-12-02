import { Column, Entity, PrimaryColumn, ManyToOne, JoinColumn} from "typeorm";
import { MlParametroOperacionalInterface } from "./MlParametroOperacional.interface";

@Entity({
    name: 'MLPARAMETROOPERACIONAL'
})
export class MlParametroOperacional implements MlParametroOperacionalInterface {

    @PrimaryColumn({ 
        type: 'varchar', 
        name: 'CHAVE'
    })  
    chave: string;

    @PrimaryColumn({ 
        type: 'int', 
        name: 'IDMCM'
    })    
    idMcm: number;

    @Column({ 
        type: 'varchar', 
        name: 'VALOR'
    })    
    valor: string;

    serialize() {
        return this;
    }
}