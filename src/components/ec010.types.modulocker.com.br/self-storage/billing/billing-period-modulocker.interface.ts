export interface BillingDetailInterface {
    id: string;
    info: {
        interval: number;
        // TODO: Remover Alias
        intervalAlias: string;
        unit?: string;
        price: number;
    }
}