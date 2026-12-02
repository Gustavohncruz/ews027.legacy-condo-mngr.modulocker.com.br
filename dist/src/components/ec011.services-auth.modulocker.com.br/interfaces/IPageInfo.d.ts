export interface IPageInfo {
    id: string;
    idx: number;
    createdAt: Date;
    updatedAt: Date;
    state?: number;
    path: string;
    name: string;
    description: string;
}
