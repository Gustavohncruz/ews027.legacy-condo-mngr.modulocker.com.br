export interface IUser {
    NOME: string;
    TELEFONE: string;
    FLCADEIRANTE?: number;
    FLUSERADM?: number;
    FLRECEIVEINCOMMONBOXES?: number;
}
export interface IUserInsertPayload {
    UUIDINTEGRADOR: string;
    USUARIO: IUser[];
}
