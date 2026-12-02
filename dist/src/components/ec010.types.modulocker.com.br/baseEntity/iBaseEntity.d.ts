export declare enum EntityLifeState {
    active = 0,
    inactive = 1,
    toDeleteLater = 2,
    locked = 3
}
export declare enum EntityLifeUserState {
    active = 0,
    inactive = 1,
    locked = 3
}
export declare enum EntityLifeOwnerState {
    active = 0,
    inactive = 1
}
export declare enum EntityLifeStateNames {
    active = "active",
    inactive = "inactive",
    toDeleteLater = "toDeleteLater",
    locked = "locked"
}
export declare enum EntityLifeStateLabels {
    active = "Ativo",
    inactive = "Inativo",
    toDeleteLater = "Para deletar depois",
    locked = "Bloqueado"
}
export declare enum EntityLifeStateUserLabels {
    active = "Ativo",
    inactive = "Inativo",
    locked = "Bloqueado"
}
export declare enum EntityLifeStateOwnerLabels {
    active = "Ativo",
    inactive = "Inativo"
}
export interface IBaseEntity {
    id?: string;
    idx?: number;
    createdAt?: Date;
    updatedAt?: Date;
    state?: EntityLifeState;
}
