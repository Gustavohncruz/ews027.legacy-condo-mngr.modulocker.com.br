import { Column, Entity, PrimaryColumn, ManyToOne, JoinColumn, Generated} from "typeorm";
import { MlTipoComplemento } from "../MlTipoComplemento/MlTipoComplemento.entity";
import { MlOwner } from "../MlOwner/MlOwner.entity";
import { MlOwnerMlTipoComplementoInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/owner-tipo-complemento/MlOwnerMlTipoComplemento.interface";

@Entity({
    name: 'MLOWNER_MLTIPOCOMPLEMENTO'
})
export class MlOwnerMlTipoComplemento implements MlOwnerMlTipoComplementoInterface {

    @PrimaryColumn({ 
        type: 'bigint', 
        name: 'IDTIPOCOMPLEMENTO'
    })  
    idTipoComplemento: number;

    @PrimaryColumn({ 
        type: 'bigint', 
        name: 'IDOWNER'
    })    
    idOwner: number;

    @Column({ 
        type: 'int', 
        name: 'ORDEM'
    })    
    ordem: number;

    @Column({ 
        type: 'varchar', 
        name: 'UUIDTIPOCOMPLEMENTO'
    })    
    @Generated('uuid')
    uuidTipoComplemento: string;    

    @ManyToOne(() => MlTipoComplemento)
    @JoinColumn({ name: "IDTIPOCOMPLEMENTO" })
    tipoComplemento: MlTipoComplemento;

    @ManyToOne(() => MlOwner)
    @JoinColumn({ name: "IDOWNER" })
    owner: MlOwner;

    serialize() {
        return this;
    }
}