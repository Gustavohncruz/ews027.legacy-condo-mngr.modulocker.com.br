export interface OwnersInfoReqInterface {
    limit: number;
    offset: number;
    ownerId: string;
}

export interface OwnerInfoInterface {
    id: string;
    name: string;
}

export interface OwnerInfoResultInterface {
    size: number;
    owners: OwnerInfoInterface[]
}