import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";
import { MlIntegradorInterface } from "./MlIntegrador.interface";

@Entity({
    name: 'MLINTEGRADOR'
})
export class MlIntegrador implements MlIntegradorInterface {
 
    @PrimaryGeneratedColumn({
        type: 'bigint',
        name: 'IDINTEGRADOR'   
    })
    idIntegrador: number;
    
    @Column({
        type: 'varchar',
        name: 'NMINTEGRADOR'        
    })    
    nmIntegrador: string;
    
    @Column({
        type: 'varchar',
        name: 'TELEFONE'
    })
    telefone?: string;
    
    @Column({
        type: 'varchar',
        name: 'EMAIL'
    })   
    email?: string;

    @Column({
        type: 'varchar',
        name: 'CONTATO'
    })   
    contato?: string;

    @Column({
        type: 'varchar',
        name: 'OBS'
    })   
    obs?: string;

    @Column({
        type: 'varchar',
        name: 'UUIDINTEGRADOR'
    })   
    uuIdIntegrador?: string;

    serialize() {

        return this;
    }
}