import { IAuthUser } from "src/components/ec011.services-auth.modulocker.com.br/interfaces/IAuthUser.interface";
import { LegacyDeliveryQueryService } from "src/common/services/delphi/legacy-delivery/legacy-delivery-query.service";
import { LegacyDeliveryActionsService } from "src/common/services/delphi/legacy-delivery/legacy-delivery-actions.service";
import { LegacyDeliveryActionDto, LegacyDeliveryPickupExtendedWhatsappDto, LegacyDeliverySearchDto } from "./types/legacy-delivery-search.dto";
import { NormalizeBoxesDto } from "./types/normalizeBox.dto";
export declare class LegacyDeliveryController {
    private readonly query;
    private readonly actions;
    constructor(query: LegacyDeliveryQueryService, actions: LegacyDeliveryActionsService);
    private scopeOf;
    private operatorOf;
    handleFilters(): Promise<{
        defaultOrder: {
            readonly attribute: "createdAt";
            readonly direction: "desc";
        };
        filters: {
            attribute: string;
            label: string;
            type: import("src/common/services/delphi/legacy-filter/legacy-filter").LegacyFilterType;
            operators: import("src/common/services/delphi/legacy-filter/legacy-filter").LegacyFilterOperator[];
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
    }>;
    handleSearch(user: IAuthUser, body: LegacyDeliverySearchDto): Promise<import("src/common/services/delphi/legacy-delivery/legacy-delivery-query.service").LegacyDeliveryPage>;
    handleDetails(user: IAuthUser, id: string): Promise<Record<string, unknown>>;
    handleCancel(user: IAuthUser, id: string): Promise<{
        results: {
            id: string;
            legacyCode: number;
        }[];
    }>;
    normalizeBox(snmcm: string, body?: NormalizeBoxesDto): Promise<import("../../models/delphi/normalizeBox/normalizeBox.interface").NormalizeBoxesResult>;
    handleRenew(user: IAuthUser, id: string, body: LegacyDeliveryActionDto): Promise<{
        results: {
            id: string;
            legacyCode: number;
            notes: string;
            expiresAt: string;
        }[];
    }>;
    handleCollect(user: IAuthUser, id: string): Promise<{
        id: string;
        legacyCode: number;
        ticket: string;
        descr: string;
    }>;
    handleAppend(user: IAuthUser, id: string): Promise<{
        id: string;
        legacyCode: number;
        ticket: string;
        descr: string;
    }>;
    handlePickupExtended(user: IAuthUser, id: string): Promise<{
        id: string;
        legacyCode: number;
        ticket: string;
    }>;
    handlePickupExtendedWhatsapp(user: IAuthUser, id: string, body: LegacyDeliveryPickupExtendedWhatsappDto): Promise<{
        id: string;
        legacyCode: number;
    }>;
    private guard;
}
