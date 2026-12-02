import { LegacyFilterOperator } from 'src/common/services/delphi/legacy-filter/legacy-filter';
export declare class LegacyFilterClauseDto {
    attribute: string;
    operator: LegacyFilterOperator;
    value: unknown;
}
export declare class LegacySearchOrderDto {
    attribute: string;
    direction?: 'asc' | 'desc';
}
export declare class LegacyDeliverySearchDto {
    query?: string;
    filters?: LegacyFilterClauseDto[];
    not?: LegacyFilterClauseDto[];
    order?: LegacySearchOrderDto;
    limit?: number;
    offset?: number;
}
export declare class LegacyDeliveryActionDto {
    notes?: string;
}
export declare class LegacyDeliveryPickupExtendedWhatsappDto {
    phone: string;
    name: string;
}
