export interface IUserComplemento {
  UUIDCOMPLEMENTO?: string;
  UUIDTIPOCOMPLEMENTO?: string;
  VLCOMPLEMENTO: string;
  DSCOMPLEMENTO?: string;
}

export interface IUserToMcm {
  UUIDUSUARIO: string;
  UUIDMCM: string;
  FLUSERADM?: number;
  COMPLEMENTO: IUserComplemento[];
  
  // Campo de retorno
  UUIDUSUARIOMCM?: string;
}