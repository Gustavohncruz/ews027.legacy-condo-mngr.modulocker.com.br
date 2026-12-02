export enum IModulockerSettingType {
    boolean = 0,
    number = 1,
    string = 2,
    enum = 3
}

export interface IModulockerSettingValue {
    /**
     * nome da configuração
     */
    key: string;
    /**
     *  tipo da valor da configuração
     */    
    type: IModulockerSettingType;
    /**
     * valor inicial da configuração
     */
    value: any;
    /**
     *  valores possíveis para a configurção
     */
    enumValues?: string[];
    /**
     *  valor para o critério de ordenação
     */
    level?: number
}

export interface IModulockerSettings {
    /**
     * 
     */
    id?: string;
    /**
     * Nome da configuração
     */
    name: string;
    /**
     * Descrição da configuração
     */
    description: string;
    /**
     * Conjunto das configurações
     */
    settings: IModulockerSettingValue[];
}

export interface IMlSettingFromTemplate {
    /**
     *  Id do template que será empregado na criação da configuração
     */    
    templateId: string;
    /**
     *  Nome que será dado à configuração
     */
    name: string;
    /**
     *  Descrição da configuração
     */
    description: string;
}