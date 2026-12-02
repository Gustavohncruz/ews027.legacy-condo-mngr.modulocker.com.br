import { Column, Entity, JoinColumn, PrimaryGeneratedColumn } from "typeorm";
import { MlTemplateBoxInterface } from "./MlTemplateBox.interface";

@Entity({
    name: 'MLTEMPLATEBOX'
})
export class MlBox implements MlTemplateBoxInterface{

    @PrimaryGeneratedColumn({
        type: 'int',
        name: 'IDTEMPLATEBOX'
    })
    idTemplateBox: number;
    
    @Column({
        type: 'varchar',
        name: 'DSTEMPLATEBOX'
    })
    dsTemplateBox: string;

    @Column({
        type: 'varchar',
        name: 'SKUTEMPLATEBOX'
    })
    skuTemplateBox: string;

    serialize() {
        return this;
    }

}