import { Column, Entity, Generated, PrimaryGeneratedColumn } from "typeorm";
import { MlTipoComplementoInterface } from "./MlTipoComplemento.interface";

@Entity({
    name: 'MLTIPOCOMPLEMENTO'
})
export class MlTipoComplemento implements MlTipoComplementoInterface {

    @PrimaryGeneratedColumn({
        type: 'bigint',
        name: 'IDTIPOCOMPLEMENTO'   
    })
    idTipoComplemento: number;
   
    @Column({ 
        type: 'varchar', 
        name: 'DSCOMPLEMENTO'
    })    
    dsComplemento: string;

    @Column({ 
        type: 'varchar', 
        name: 'UUIDTIPOCOMPLEMENTO'
    })  
    @Generated('uuid')  
    uuidTipoComplemento: string;    

    serialize() {
        return this;
    }
}