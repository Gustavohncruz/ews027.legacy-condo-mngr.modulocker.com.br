import { Column, Entity, PrimaryColumn, ManyToOne, JoinColumn} from "typeorm";
import { MlMcmMlTipoComplementoInterface } from "./MlMcmTipoComplemento.entity";
import { MlTipoComplemento } from "../MlTipoComplemento/MlTipoComplemento.entity";
import { MlMcm } from "../MlMcm/MlMcm.entity";

@Entity({
    name: 'MLMCM_MLTIPOCOMPLEMENTO'
})
export class MlMcmMlTipoComplemento implements MlMcmMlTipoComplementoInterface {

    @PrimaryColumn({ 
        type: 'int', 
        name: 'IDTIPOCOMPLEMENTO'
    })  
    idTipoComplemento: number;

    @PrimaryColumn({ 
        type: 'int', 
        name: 'IDMCM'
    })    
    idMcm: number;

    @Column({ 
        type: 'int', 
        name: 'ORDEM'
    })    
    ordem: number;

    @ManyToOne(() => MlTipoComplemento)
    @JoinColumn({ name: "IDTIPOCOMPLEMENTO" })
    tipoComplemento: MlTipoComplemento;

    @ManyToOne(() => MlMcm)
    @JoinColumn({ name: "IDMCM" })
    mcm: MlMcm;

    serialize() {
        return this;
    }
}