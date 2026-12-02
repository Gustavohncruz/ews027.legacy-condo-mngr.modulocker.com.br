import { DataSource } from "typeorm";
import { LegacySearchRequest } from "../legacy-filter/legacy-filter";
import { LegacyDeliveryRow, LegacyDeliveryViewAssembler } from "./legacy-delivery-view.assembler";
export declare class LegacyDeliveryNotFoundError extends Error {
}
export interface LegacyDeliveryPage {
    info: {
        total: number;
        size: number;
        offset: number;
        limit: number;
    };
    data: Array<Record<string, unknown>>;
}
export declare class LegacyDeliveryQueryService {
    private readonly dataSource;
    private readonly assembler;
    constructor(dataSource: DataSource, assembler: LegacyDeliveryViewAssembler);
    describeFilters(): {
        defaultOrder: {
            readonly attribute: "createdAt";
            readonly direction: "desc";
        };
        filters: {
            attribute: string;
            label: string;
            type: import("../legacy-filter/legacy-filter").LegacyFilterType;
            operators: import("../legacy-filter/legacy-filter").LegacyFilterOperator[];
            enumValues: (string | number)[];
            humanize: Record<string, string>;
            orderable: boolean;
        }[];
        orders: {
            attribute: string;
            label: string;
        }[];
        supportsFuzzy: false;
        supportsText: boolean;
    };
    search(request: LegacySearchRequest, scopedCondoIds?: string[]): Promise<LegacyDeliveryPage>;
    findDetailed(uuid: string, scopedCondoIds?: string[]): Promise<Record<string, unknown>>;
    findByUuid(uuid: string, scopedCondoIds?: string[]): Promise<LegacyDeliveryRow>;
    private mcmsOf;
    private textClause;
    private rowsOf;
    private findSteps;
    private findLastRenewal;
    private static readonly DETAIL_FROM;
    private static readonly COLUMNS;
}
