export enum EntityLifeState {
    active=0,
    inactive=1,
    toDeleteLater=2,
    locked=3,    
}

export enum EntityLifeUserState {
    active=0,
    inactive=1,
    locked=3,
}

export enum EntityLifeOwnerState {
    active=0,
    inactive=1,
}

export enum EntityLifeStateNames {
    active='active',
    inactive='inactive',
    toDeleteLater='toDeleteLater',
    locked='locked',    
}

export enum EntityLifeStateLabels {
    active='Ativo',
    inactive='Inativo',
    toDeleteLater='Para deletar depois',
    locked='Bloqueado',
}

export enum EntityLifeStateUserLabels {
    active='Ativo',
    inactive='Inativo',
    locked='Bloqueado',
}

export enum EntityLifeStateOwnerLabels {
    active='Ativo',
    inactive='Inativo',
}

export interface IBaseEntity {
    id ?: string;
    idx?: number;    
    createdAt?: Date;
    updatedAt?: Date;
    state    ?: EntityLifeState;    
}