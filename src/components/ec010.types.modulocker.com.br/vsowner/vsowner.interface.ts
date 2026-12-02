export interface IVsOwnerCreate {
    phone: string;
    name: string;
    password?: string;
}

export interface IVsOwnerUpdate {
    id: string;
    phone: string;
    name: string;
}

export interface IVsOwner {
    idx?: string;
    uuid?: string;
    id?: string;
    description?: string;
    createdAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date | null;
    active?: boolean;
    user: {
        idx: string;
        phone: string;
        name: string;
        email?: string;
        fcmToken?: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        active: boolean;
    };
    profile: {
        idx: string;
        name: string;
        description: string;
        type: number;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        active: boolean;
    };
    root?: {
        idx: string;
        uuid: string;
        id: string;
        description: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        active: boolean;
    };
}