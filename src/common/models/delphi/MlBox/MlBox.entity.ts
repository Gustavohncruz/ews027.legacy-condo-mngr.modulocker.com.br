import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { MlBoxInterface } from "./MlBox.interface";
import { MlTemplateBoxDetail } from "../MlTemplateBoxDetail/MlTemplateBoxDetail.entity";

@Entity({
    name: 'MLBOX'
})
export class MlBox implements MlBoxInterface{

    @PrimaryGeneratedColumn({
        type: 'int',
        name: 'IDBOX'
    })
    idBox: number;
    
    @Column({
        type: 'int',
        name: 'IDPARAMETRO'
    })
    idParametro: number;

    @Column({
        type: 'int',
        name: 'IDUNIDADELOGICA'
    })
    idUnidadeLogica: number;

    @Column({
        type: 'int',
        name: 'IDTAMANHOBOX'
    })
    idTamanhoBox: number;

    @Column({
        type: 'int',
        name: 'SITUACAO'
    })
    situacao: number;

    @Column({
        type: 'datetime',
        name: 'DHINSTALACAO'
    })
    dhInstalacao: Date;
    
    @Column({
        type: 'datetime',
        name: 'DHATIVACAO'
    })
    dhAtivacao: Date;
    
    @Column({
        type: 'datetime',
        name: 'DHDESINSTALACAO'
    })
    dhDesinstalacao: Date;
    
    @Column({
        type: 'int',
        name: 'LINHA'
    })
    linha: number;
    
    @Column({
        type: 'int',
        name: 'COLUNA'
    })
    coluna: number;
    
    @Column({
        type: 'int',
        name: 'NUMERO'
    })
    numero: number;

    @Column({
        type: 'int',
        name: 'DRIVERBOX'
    })
    driverBox: number;

    @Column({
        type: 'int',
        name: 'CHANNEL'
    })
    channel: number;

    @Column({
        type: 'int',
        name: 'IDTEMPLATEBOXDETAIL'
    })
    idTemplateBoxDetail: number;
    
    @Column({
        type: 'int',
        name: 'TAG'
    })
    tag: number;   
    

    serialize() {

        return this;
    }

}