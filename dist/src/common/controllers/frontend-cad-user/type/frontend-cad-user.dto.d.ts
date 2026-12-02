export declare class ComplementoItemDto {
    idComplemento?: number;
    idTipoComplemento: number;
    ordem: number;
    vlComplemento: string;
}
export declare class UsuarioMcmVinculoDto {
    uuidUsuarioMcm?: string;
    idMcm: number;
    idGrupoUsuario?: number;
    flUserAdm: number;
    stUsuario: number;
    complementos: ComplementoItemDto[];
}
export declare class CreateUsuarioDto {
    nmUsuario: string;
    telefone: string;
    flCadeirante?: number;
    notifyWpp?: number;
    stUsuario?: number;
    mcms: UsuarioMcmVinculoDto[];
}
export declare class UpdateUsuarioDto {
    nmUsuario?: string;
    telefone?: string;
    flCadeirante?: number;
    notifyWpp?: number;
    stUsuario?: number;
    mcms?: UsuarioMcmVinculoDto[];
}
export declare class FilterUsuarioDto {
    filter?: string;
    page?: number;
    limit?: number;
}
