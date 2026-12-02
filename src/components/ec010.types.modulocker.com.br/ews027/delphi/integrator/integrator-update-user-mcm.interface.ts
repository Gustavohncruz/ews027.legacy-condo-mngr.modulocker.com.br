// ==========================================
// 1. INTERFACES PARA QUANTIDADE E BUSCA
// ==========================================

export interface IClientUserQtd {
  QTD: number;
}

export interface IUserCompl {
  IDCOMPLEMENTO?: number;
  IDENDERECO?: number;
  IDTIPOCOMPLEMENTO: number;
  VLCOMPLEMENTO?: string;
  DSCOMPLEMENTO: string;
  UUIDTIPOCOMPLEMENTO?: string;
  UUIDCOMPLEMENTO?: string;
}

export interface IMcmListIntegrador {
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
  ENDECOMPL: IUserCompl[];
}

export interface IUser {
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
  MCMLIST: IMcmListIntegrador[];
}


// ==========================================
// 2. INTERFACES PARA ASSOCIAÇÃO NO MCM
// ==========================================

export interface IUpdateUserComplemento {
  UUIDCOMPLEMENTO: string;
  VLCOMPLEMENTO: string;
  DSCOMPLEMENTO?: string;
}

export interface IUpdateUserToMcm {
  UUIDUSUARIO: string;
  UUIDMCM: string;
  FLUSERADM?: number;
  COMPLEMENTO: IUpdateUserComplemento[];
  UUIDUSUARIOMCM?: string;
}