import { ParametroOperacionalDTO } from "../../parametroOperacional/types/parametroOperacional-update.dto";
import { McmParameterDTO } from "../../mcmParameter/types/mcmParameter-update.dto";
import { TemplateNodeDTO } from "../../nodeTemplate/type/nodeTemplate-update.dto";
export declare class ModulockerUpdateDTO {
    id: string;
    description: string;
}
export declare class ModulockerPatchDTO {
    idMcm?: number;
    snMcm: string;
    dhInstalacao?: Date;
    dhAtivacao?: Date;
    dhDesinstalacao?: Date;
    dsMcm?: string;
    cahtaValidityMin?: number;
    uuidMcm?: string;
    aprovacaoAutomatica?: number;
    flBlockCadeirante?: number;
    protoBuffer?: number;
    idEndereco?: number;
    connId?: string;
    ip?: string;
    stMcm?: number;
    uuidInstall?: string;
    idInstall: number;
    isBrokerModulocker?: number;
    managementnodejs?: number;
    parametroOperacional?: ParametroOperacionalDTO[];
    mcmParameter?: McmParameterDTO[];
    box: TemplateNodeDTO[];
}
