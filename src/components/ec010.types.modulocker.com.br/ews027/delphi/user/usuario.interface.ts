export interface UsuarioInsertInterface {  
    nmUsuario?: string;
    cpf?: string;
    telefone?: string;
    email?: string;
    token?: string;
    obs?: string;
    login?: string;
    senha?: string;
    smsToken?: string;
    systemOp?: string;
    versionOp?: string;
    stUsuario?: number;
    dtUpdate?: Date;
    guid?: string;
    flCadeirante?: number;
    nickname?: string;
    addToken?: string;
    dtToken?: Date;
    idParentUser?: number;
    flReceiveInCommonBoxes?: number;
    idParentMcm?: number;
    dtAtivacao?: Date;
    idStApp?: number;
    uuidUsuario: string;
    tokenEmergencial?: string;
    appVersion?: string;
    notifyWpp?: number;
    updatePsw?: number;
    complemento?: string;
    idRest?: number;
    idUsuarioRest?: number;
    dtLog?: Date;
    flManagementApp?: number;
    syncNodeJs?: number;
    modulocker: ModulockerGrupoInsertInterface[];
}

export interface ModulockerGrupoInsertInterface {    
    snMcm: string;
    flUserAdm?: number;
    stUsuario?: number;
    flManagementApp?: number;
    complemento?: ComplementoInsertInterface[];
}

export interface ComplementoInsertInterface {
    uuidComplemento?: string;
    dsComplemento: string;
    vlComplemento: string;
}