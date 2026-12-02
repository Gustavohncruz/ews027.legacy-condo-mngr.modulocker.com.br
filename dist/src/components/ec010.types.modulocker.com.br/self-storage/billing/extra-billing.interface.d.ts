export interface ExtraBillingInterface {
    id: string;
    info: {
        interval: number;
        intervalAlias: string;
        unit?: string;
        price: number;
    };
}
