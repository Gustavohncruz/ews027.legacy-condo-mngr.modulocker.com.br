import { ModulockerInterface } from "./Modulocker.interface";
export declare class Modulocker implements ModulockerInterface {
    idMcm: number;
    idEndereco: number;
    snMcm: string;
    dhInstalacao: Date;
    dhAtivacao: Date;
    dhDesinstalacao: Date;
    dsMcm: string;
    connId: string;
    ip: string;
    idInstall: number;
    stMcm: number;
    cahtaValidityMin: number;
    uuidMcm: string;
    aprovacaoAutomatica: number;
    isBrokerModulocker: number;
    flBlockCadeirante: number;
    protoBuffer: number;
    managementnodejs: number;
}
