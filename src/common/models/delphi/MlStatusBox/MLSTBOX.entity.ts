import { Column, Entity, JoinColumn, PrimaryGeneratedColumn } from "typeorm";

@Entity({
    name: 'MLSTBOX'
})
export class MlStBox {

    @PrimaryGeneratedColumn({
        type: 'int',        
    })    
    @JoinColumn({
        name: 'IDSTBOX'
    })
    id: number;
    
    @Column({
        type: 'varchar',
    })
    @JoinColumn({
        name: 'NOME'
    })
    name: string;
}