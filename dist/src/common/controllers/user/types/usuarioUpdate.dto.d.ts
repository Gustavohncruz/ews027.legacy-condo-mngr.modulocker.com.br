import { ComplementoUpdateInterface, ModulockerGrupoUpdateInterface, UsuarioUpdateInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/user/usuarioUpdate.interface";
export declare class ComplementoUpdateDTO implements ComplementoUpdateInterface {
    uuidComplemento?: string;
    dsComplemento: string;
    vlComplemento: string;
}
export declare class ModulockerGrupoUpdateDTO implements ModulockerGrupoUpdateInterface {
    snMcm: string;
    flUserAdm?: number;
    stUsuario?: number;
    flManagementApp?: number;
    complemento: ComplementoUpdateDTO[];
}
export declare class UsuarioUpdateDTO implements UsuarioUpdateInterface {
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
    managementnodejs?: number;
    syncNodeJs?: number;
    modulocker?: ModulockerGrupoUpdateDTO[];
}
