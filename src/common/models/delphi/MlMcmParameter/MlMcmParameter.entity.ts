import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";
import { McmParameterInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/mcmParameter/mcmParameter.interface";

@Entity({
    name: 'MLMCMPARAMETER'
})
export class MlMcmParameter implements McmParameterInterface {
 
    @PrimaryGeneratedColumn({
        type: 'bigint',
        name: 'IDMCMPARAMETER'   
    })
    idMcmParameter: number;
    
    @Column({
        type: 'bigint',
        name: 'IDMCM'        
    })    
    idMcm: number;
    
    @Column({
        type: 'varchar',
        name: 'CHAVE'
    })
    chave: string;
    
    @Column({
        type: 'varchar',
        name: 'VALOR'
    })   
    valor: string; 

    serialize() {

        return this;
    }
}