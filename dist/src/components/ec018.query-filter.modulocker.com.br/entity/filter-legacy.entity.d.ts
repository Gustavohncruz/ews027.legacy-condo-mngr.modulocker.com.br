import { EntityLifeState } from './filter-entity.interface';
export declare abstract class SystemBaseEntityLegacyFull {
    id: string;
    idx: number;
    createdAt: Date;
    updatedAt: Date;
    state: EntityLifeState;
    serialize(): this;
}
