import { Column, Entity, Generated, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { CondoLegacyInterface } from "./condo.interface";
import { FilterAttribute } from "src/components/ec018.query-filter.modulocker.com.br/core/filter-attribute.decorator";
import { FilterOperatorsDef } from "src/components/ec018.query-filter.modulocker.com.br/core/filter-types";
import { MlMcm } from "../MlMcm/MlMcm.entity";
import { LegacyCondoInfoInterface } from "src/components/ec016.message.bus.modulocker.com.br/legacy-condo/types/legacy-condo.types";

@Entity({
    name: 'MLINSTALL'
})
export class MlInstall implements CondoLegacyInterface {
    
    @PrimaryGeneratedColumn({
        type: 'bigint',
        name: 'IDINSTALL'   
    })
    idx: number;

    @FilterAttribute({
        name: 'site',
        operators: [
            FilterOperatorsDef.eq, 
            FilterOperatorsDef.in
        ]
    })
    @Column({
        type: 'varchar',
        name: 'IDSITE'        
    })    
    site: string;

    @FilterAttribute({
        name: 'id',
        operators:[
            FilterOperatorsDef.eq,
            FilterOperatorsDef.in
        ]
    })
    @Column({
        type: 'varchar',
        name: 'UUIDINSTALL',
        nullable: false,
    })
    @Generated('uuid')
    id: string;
   
    @FilterAttribute({
        name: 'description',
        operators:[
            FilterOperatorsDef.like,
            FilterOperatorsDef.eq
        ]
    })
    @Column({
        type: 'varchar',
        name: 'DSINSTALL',
        nullable: false,
    })   
    description: string;

    @Column({
        type: 'int',
        name: 'IDINTEGRADOR'        
    })    
    idIntegrador: number;

    @Column({
        type: 'int',
        name: 'IDOWNER'
    })
    idOwner: number;

    @OneToMany(() => MlMcm, (mcm) => mcm.condo)
    mcms: MlMcm[];

    serialize() {

        return this;
    }
}