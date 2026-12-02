export interface IEntityUpdateLog {
    requestedAt: Date;
    entityId: string;
    entityName: string;
    service: string;
    old: any;
    new: any;
    userId: string;
}
