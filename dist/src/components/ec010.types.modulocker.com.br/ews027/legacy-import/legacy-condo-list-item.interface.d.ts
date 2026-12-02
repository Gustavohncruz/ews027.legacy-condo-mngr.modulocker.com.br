export type LegacyCondoListStatusFilter = 'active' | 'inactive' | 'all';
export interface LegacyCondoListRequestInterface {
    where: any;
    offset: number;
    limit: number;
    status?: LegacyCondoListStatusFilter;
}
export interface LegacyCondoListItemInterface {
    id: string;
    site: string;
    description: string;
    cnpj: string;
    razaoSocial: string;
    mcmCount: number;
    userCount: number;
    activeMcmCount: number;
    businessModel: number;
    lastTransactionAt: string;
}
