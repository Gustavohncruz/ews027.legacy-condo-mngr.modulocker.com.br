import { ModulockerBoxSize } from "../modulocker/modulocker-box.interface";

//Tipos de doit
export enum DoItType {
    DoitFactory = 0,
    DoitSettings = 1,
    DoitGvOpenDoorByUser = 3,
    DoitGvAdminAccess = 4,
}

//Payloads de doit, fabricação
export interface DoitFactoryInterface {
    serialNumber: string;
    modulocker: string;
    modulockerAuth: string;
    rabbitPwd: string;
    aesKey: number[];
    aesIv: number[];
    hashSecret: number[];
}

//Payloads de doit, menu de configuração
export interface DoitSettingsInterface {
    apiPathServers: string;
    m2mUrlBase: string;
}

//Payloads de doit, abertura de box por usuário do guarda-volumes
export interface DoitGvOpenDoorByUseInterface {
    localId: string;
    code: string;
    password: string;
    box: number;
    size: string;
    currentToken: string;
}

//Payloads de doit, acesso ao menu administrativo
export interface DoitGvAdminAccessInterface {
    adminToken: string;
}