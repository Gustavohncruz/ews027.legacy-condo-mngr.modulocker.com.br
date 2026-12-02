export declare enum EntityLifeState {
    active = 0,
    inactive = 1,
    toDeleteLater = 2,
    locked = 3
}
export interface BaseEntityIface {
    id: string;
    idx: number;
    createdAt: Date;
    updatedAt: Date;
    state: EntityLifeState;
}
export interface BaseEntityFullIface extends BaseEntityIface {
}
