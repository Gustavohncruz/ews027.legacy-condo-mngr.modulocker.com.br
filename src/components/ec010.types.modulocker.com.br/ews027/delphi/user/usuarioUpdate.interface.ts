export interface UsuarioUpdateInterface {
    idUsuario?: number;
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
    modulocker?: ModulockerGrupoUpdateInterface[];    
}

export interface ModulockerGrupoUpdateInterface {    
    snMcm: string;
    flUserAdm?: number;
    stUsuario?: number;
    flManagementApp?: number;
    complemento: ComplementoUpdateInterface[];
}

export interface ComplementoUpdateInterface {
    uuidComplemento?: string;
    dsComplemento: string;
    vlComplemento: string;
}