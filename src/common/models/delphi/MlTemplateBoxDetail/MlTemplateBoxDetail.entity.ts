import { Column, Entity, JoinColumn, PrimaryGeneratedColumn } from "typeorm";
import { MlTemplateBoxDetailInterface } from "./MlTemplateBoxDetail.interface";

@Entity({
    name: 'MLTEMPLATEBOXDETAIL'
})
export class MlTemplateBoxDetail implements MlTemplateBoxDetailInterface{

    @PrimaryGeneratedColumn({
        type: 'int',
        name: 'IDTEMPLATEBOXDETAIL'
    })
    idTemplateBoxDetail: number;
    
    @Column({
        type: 'int',
        name: 'IDTEMPLATEBOX'
    })
    idTemplateBox: number;

    @Column({
        type: 'int',
        name: 'IDTAMANHOBOX'
    })
    idTamanhoBox: number;

    @Column({
        type: 'int',
        name: 'ORDEM'
    })
    ordem: number;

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
        name: 'IDPARAMETRO'
    })
    idParametro: number;
    
    @Column({
        type: 'int',
        name: 'SLOT_INIC'
    })
    slotInic: number;
    
    @Column({
        type: 'int',
        name: 'SLOT_FIM'
    })
    slotFim: number;
    
    @Column({
        type: 'int',
        name: 'DTATUALIZACAO'
    })
    dtAtualizacao: number;
    
    @Column({
        type: 'int',
        name: 'CHANNEL'
    })
    channel: number;

}