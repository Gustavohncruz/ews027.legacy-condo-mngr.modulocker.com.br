export interface IBoxesInfo {
    total: {
        p: number;
        m: number;
        g: number;
        gg: number;
        xg: number;
    };
    available: {
        p: number;
        m: number;
        g: number;
        gg: number;
        xg: number;
    };
}
export type IBoxesInfoEntry = IBoxesInfo & {
    serialNumber: string;
};
export interface IBoxesInfoList {
    items: Array<IBoxesInfoEntry | null>;
    totals: IBoxesInfo;
}
