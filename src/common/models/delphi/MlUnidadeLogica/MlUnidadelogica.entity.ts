import { Column, Entity, Generated, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { MlUnidadeLogicaInterface } from "./MlUnidadelogica.interface";

@Entity({
    name: 'MLUNIDADELOGICA'
})
export class MlUnidadeLogica implements MlUnidadeLogicaInterface{   
    
    @PrimaryGeneratedColumn({
        type: 'int',
        name: 'IDUNIDADELOGICA'
    })
    idUnidadeLogica: number;

    @Column({
        type: 'int',
        name: 'IDMODELONEGOCIO'
    })
    idModeloNegocio: number;
    
    @Column({
        type: 'datetime',
        name: 'DHATIVACAO'
    })
    dhAtivacao: Date;
        
    @Column({
        type: 'int',
        name: 'IDMODULE'
    })
    idModule: number;
       
    @Column({
        type: 'varchar',
        name: 'DSUNIDADE'
    })
    dsUnidade: string;
        
    @Column({
        type: 'int',
        name: 'STUNIDADELOGICA'
    })
    stUnidadeLogica: number;

    @Column({
        type: 'varchar',
        name: 'UUIDUNIDADELOGICA'
    })
    @Generated('uuid')
    uuidUnidadeLogica: string;
     
    serialize() {
        return this;
    }
}
