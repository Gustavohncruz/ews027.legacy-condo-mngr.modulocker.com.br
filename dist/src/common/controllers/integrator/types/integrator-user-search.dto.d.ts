export declare class UserComplDto {
    IDCOMPLEMENTO?: number;
    IDENDERECO?: number;
    IDTIPOCOMPLEMENTO: number;
    VLCOMPLEMENTO?: string;
    DSCOMPLEMENTO: string;
    UUIDTIPOCOMPLEMENTO?: string;
    UUIDCOMPLEMENTO?: string;
}
export declare class McmListIntegradorDto {
    IDMCM: number;
    DSMCM: string;
    IDOWNER: number;
    IDENDERECO: number;
    LOGRADOURO: string;
    NUMERO: string;
    BAIRRO: string;
    CEP: string;
    DSCIDADE: string;
    UF: string;
    FLUSERADM: number;
    IDSITE: string;
    DSINSTALL: string;
    UUIDINSTALL: string;
    UUIDINTEGRADOR: string;
    UUIDUSUARIOMCM: string;
    UUIDMCM: string;
    ENDECOMPL: UserComplDto[];
}
export declare class IntegradorUserSearchDto {
    IDUSUARIO: number;
    NMUSUARIO: string;
    TELEFONE: string;
    OBS: string;
    PSW: string;
    SYSTEMOP: string;
    VERSIONOP: string;
    STUSUARIO: number;
    GUID?: string;
    NICKNAME: string;
    CADEIRANTE: number;
    RECEIVEINCOMMONBOXES: number;
    UUIDUSUARIO: string;
    MCMLIST: McmListIntegradorDto[];
}
