export declare class UserComplementoDto {
    UUIDCOMPLEMENTO?: string;
    UUIDTIPOCOMPLEMENTO?: string;
    VLCOMPLEMENTO: string;
    DSCOMPLEMENTO?: string;
}
export declare class IntegradorUserToMcmDto {
    UUIDUSUARIO: string;
    UUIDMCM: string;
    FLUSERADM?: number;
    COMPLEMENTO: UserComplementoDto[];
    UUIDUSUARIOMCM?: string;
}
