import { McmParameterInterface } from "../mcmParameter/mcmParameter.interface";
import { ParametroOperacionalInterface } from "../parametroOperacional/parametroOperacional.interface";
import { TemplateNodeInterface } from "../templateNode/templateNode.interface";

export interface CreateModulockerInterface {
    idMcm?: number;
    snMcm: string;
    dhInstalacao?: Date;
    dhAtivacao?: Date;
    dhDesinstalacao?: Date;
    dsMcm: string;
    cahtaValidityMin?: number;
    uuidMcm: string;
    aprovacaoAutomatica?: number;
    flBlockCadeirante?: number;
    protoBuffer?: number;
    idEndereco?: number;
    connId?: string;
    ip?: string;
    stMcm?: number;
    uuidInstall: string;
    idInstall?: number;
    isBrokerModulocker?: number; 
    flManagementApp?: number;
    parametroOperacional?: ParametroOperacionalInterface[];
    mcmParameter?: McmParameterInterface[]; 
    box: TemplateNodeInterface[];
}