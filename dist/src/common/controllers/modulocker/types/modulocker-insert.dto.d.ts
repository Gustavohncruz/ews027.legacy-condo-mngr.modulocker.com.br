import { CreateModulockerInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/modulocker/createModulocker.interface";
import { McmParameterDTO } from "../../mcmParameter/types/mcmParameter-update.dto";
import { ParametroOperacionalDTO } from "../../parametroOperacional/types/parametroOperacional-update.dto";
import { TemplateNodeDTO } from "../../nodeTemplate/type/nodeTemplate-update.dto";
export declare class ModulockerInsertDTO implements CreateModulockerInterface {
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
    isBrokerModulocker?: number;
    managementnodejs?: number;
    parametroOperacional?: ParametroOperacionalDTO[];
    mcmParameter?: McmParameterDTO[];
    box: TemplateNodeDTO[];
}
