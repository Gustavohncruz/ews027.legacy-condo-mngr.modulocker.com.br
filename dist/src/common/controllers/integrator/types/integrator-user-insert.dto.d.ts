export declare class UserDto {
    NOME: string;
    TELEFONE: string;
    FLCADEIRANTE?: number;
    FLUSERADM?: number;
    FLRECEIVEINCOMMONBOXES?: number;
}
export declare class IntegratorUserInsertDto {
    UUIDINTEGRADOR: string;
    USUARIO: UserDto[];
}
