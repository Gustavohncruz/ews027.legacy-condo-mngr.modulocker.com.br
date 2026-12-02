export declare class McmComplementoDto {
    IDCOMPLEMENTO: number;
    IDENDERECO: number;
    IDTIPOCOMPLEMENTO: number;
    VLCOMPLEMENTO: string;
    DSCOMPLEMENTO: string;
}
export declare class McmTipoComplementoDto {
    IDTIPOCOMPLEMENTO: number;
    DSCOMPLEMENTO: string;
    UUIDTIPOCOMPLEMENTO: string;
    ORDEM: number;
}
export declare class AccessRestrictDto {
    IDACCESSRESTRICT: number;
    DSRESTRICT: string;
    DHBEGIN: Date;
    DHEND: Date;
}
export declare class AccessPeriodDto {
    IDTEMPLATEPERIOD: number;
    DSPERIOD: string;
    IDPERIOD: number;
    DAYOFWEEK: number;
    DHBEGIN: string;
    DHEND: string;
}
export declare class BoxParameterDto {
    IDPARAMETER: number;
    IDPARAMETERDETAIL: number;
    KEY: string;
    VALUE: string;
}
export declare class BoxDto {
    IDBOX: number;
    IDPARAMETER: number;
    IDLOGICUNITY: number;
    IDSIZEBOX: number;
    STBOX: number;
    DHINSTALL: Date;
    DHACTIVATION: Date;
    DHUNINSTALL: Date;
    LINE: number;
    COLUMN: number;
    TAGR: number;
    DSSIZE: string;
    HEIGHT: number;
    WIDTH: number;
    DEPTH: number;
    SKU: string;
    IDTYPEBOX: number;
    DSTYPEBOX: string;
    IDOWNER: number;
    DSOWNER: string;
    CNPJ: string;
    EXCLUSIVEBOX: number;
    IDBUSINESSMODEL: number;
    DSBUSINESSMODEL: string;
    DSPARAMETER: string;
    IDTEMPLATEBOXDETAIL: number;
    CHANNEL: number;
    TAG: number;
    PARAMETERS: BoxParameterDto[];
}
export declare class ModuleDto {
    IDMODULE: number;
    IDMCM: number;
    NRORDER: number;
    DSMODULE: string;
    OBS: string;
    SNMODULE: string;
    BRIDGEUID: number;
    BRIDGEADDR: number;
    IDTEMPLATEBOX: number;
    BOX: BoxDto[];
}
export declare class RegisterMCMDto {
    IDMCM: number;
    IDENDERECO: number;
    IDMODELOMCM: number;
    IDSITE: string;
    DSINSTALL: string;
    UUIDINSTALL: string;
    UUIDMCM: string;
    SNMCM: string;
    DHINSTALACAO: Date;
    DHATIVACAO: Date;
    UID: string;
    SEED: string;
    DSMCM: string;
    OBS: string;
    CONNID: string;
    LAT: number;
    LON: number;
    IP: string;
    LOGRADOURO: string;
    NUMERO: string;
    BAIRRO: string;
    CEP: string;
    DSCIDADE: string;
    DSUF: string;
    COMPLEMENTO: McmComplementoDto[];
    TIPOCOMPLEMENTO: McmTipoComplementoDto[];
    RESTRICTIONS: AccessRestrictDto[];
    ACCESSPERIOD: AccessPeriodDto[];
    MODULE: ModuleDto[];
}
