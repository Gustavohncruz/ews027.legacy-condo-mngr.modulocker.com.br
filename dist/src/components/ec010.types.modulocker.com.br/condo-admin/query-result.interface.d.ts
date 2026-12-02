export interface QueryFormaterInterface {
    info: {
        total: number;
        size: number;
        offset: number;
        limit: number;
    };
    data: any[];
}
