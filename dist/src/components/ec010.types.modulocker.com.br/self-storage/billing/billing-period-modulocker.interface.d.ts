export interface BillingDetailInterface {
    id: string;
    info: {
        interval: number;
        intervalAlias: string;
        unit?: string;
        price: number;
    };
}
