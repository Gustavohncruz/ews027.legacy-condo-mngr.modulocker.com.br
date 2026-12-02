import { IBaseEntity } from 'src/components/ec010.types.modulocker.com.br/baseEntity/iBaseEntity';
import { IModulockerSet } from 'src/components/ec010.types.modulocker.com.br/modulocker/modulocker-set.interface';
import { IModulockerResident } from '../resident/modulocker-resident.interface';

export enum KindType {
    numerical=0,
    list=1,
    alpha=2
}

export interface IBuildingKinds extends IBaseEntity {
    /**
     * ordem da hierarquia do kind da estrutura de endereço do prédio
     */
    order: number;

    /**
     * valor que será o nome do complemento
     */
    kind: string;       

    /**
     *  tipo do kind
     */
    type?: KindType|string;
    
    /**
     *  valores para o Kind list
     */
    kindListValues?: string[]

    /**
     *  Regex do kind
     */
    kindRegex?: string;

    /**
     *  Building do kind
     */
    building?: IBuilding|string;
}

export interface IBuildingUnitValue extends IBaseEntity {
    /**
     * referência para o king deste valor
     */
    kind: IBuildingKinds|string;
    /**
     *  valor do complemento
     */
    value: string;
}

export interface IBuildingUnit extends IBaseEntity {
    /**
     *  Tipo da unidade
     */
    description?: string;
    /**
     * Complementos do usuário
     */
    values: IBuildingUnitValue[];
    /**
     * Usuário
     */
    // residents?: IModulockerResident[];    
}

export interface IBuilding extends IBaseEntity {
    /**
     * 
     */
    description?: string;
    /**
     * 
     */
    units?: IBuildingUnit[];
    /**
     * 
     */
    modulockers?: IModulockerSet[];
    /**
     * 
     */
    kinds?: IBuildingKinds[];
    /**
     * 
     */
    condo?: string;
    /**
     * 
     */
    building?: string;
}

export interface ISwapKindOrder {
    first: string;
    second: string;
}

export interface IAddBuildingUnits {
    /**
     * id do prédio/condomínio
     */
    building: string;
    /**
     * Dados das unidades que serão inseridas
     */
    units: IBuildingUnit[];
}

export interface IRemoveBuildingUnits {
    /**
     * id do prédio/condomínio
     */
    building: string;
    /**
     * Ids das unidades que serão removidas
     */
    units: string[];
}

export interface IUpdateBuildingUnit {
    /**
     *  id da unidade
     */
    id: string;
    /**
     * descrição da unidade
     */
    description: string;
    /**
     * valores dos complementos para a unidade
     */
    values?: IBuildingUnitValue[];
}
