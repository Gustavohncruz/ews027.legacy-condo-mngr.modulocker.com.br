import { DataSource } from "typeorm";
import { AppBffDeliveryCancelService } from "../app-bff/app-bff-delivery-cancel.service";
import { AppBffDeliveryRenewService } from "../app-bff/app-bff-delivery-renew.service";
import { AppBffAdminTicketService } from "../app-bff/app-bff-admin-ticket.service";
import { BusEzVaultService } from "src/components/ec016.message.bus.modulocker.com.br/ews007/ez-vault/ez-vault.service";
import { BusWppMessageService } from "src/components/ec016.message.bus.modulocker.com.br/wpp-message/wpp-message.service";
import { LegacyDeliveryQueryService } from "./legacy-delivery-query.service";
import { NormalizeBoxesInput, NormalizeBoxesResult } from "src/common/models/delphi/normalizeBox/normalizeBox.interface";
export declare class LegacyDeliveryWithoutBoxError extends Error {
}
export declare class LegacyDeliveryNotPickableError extends Error {
}
export interface LegacyDeliveryOperator {
    id: string;
    name: string;
}
export declare class LegacyDeliveryActionsService {
    private readonly dataSource;
    private readonly query;
    private readonly cancelService;
    private readonly renewService;
    private readonly ticketService;
    private readonly ezVault;
    private readonly wpp;
    private readonly logger;
    constructor(dataSource: DataSource, query: LegacyDeliveryQueryService, cancelService: AppBffDeliveryCancelService, renewService: AppBffDeliveryRenewService, ticketService: AppBffAdminTicketService, ezVault: BusEzVaultService, wpp: BusWppMessageService);
    cancel(uuid: string, operator: LegacyDeliveryOperator, scopedCondoIds?: string[]): Promise<{
        id: string;
        legacyCode: number;
    }>;
    normalizeBox(snmcm: string, input?: NormalizeBoxesInput): Promise<NormalizeBoxesResult>;
    private static generateCommandTid;
    renew(uuid: string, operator: LegacyDeliveryOperator, scopedCondoIds?: string[], notes?: string): Promise<{
        id: string;
        legacyCode: number;
        notes: string;
        expiresAt: string;
    }>;
    collect(uuid: string, operator: LegacyDeliveryOperator, scopedCondoIds?: string[]): Promise<{
        id: string;
        legacyCode: number;
        ticket: string;
        descr: string;
    }>;
    append(uuid: string, operator: LegacyDeliveryOperator, scopedCondoIds?: string[]): Promise<{
        id: string;
        legacyCode: number;
        ticket: string;
        descr: string;
    }>;
    pickupExtended(uuid: string, scopedCondoIds?: string[]): Promise<{
        id: string;
        legacyCode: number;
        ticket: string;
    }>;
    pickupExtendedByWhatsapp(uuid: string, input: {
        phone: string;
        name: string;
    }, scopedCondoIds?: string[]): Promise<{
        id: string;
        legacyCode: number;
    }>;
    private pickupExtendedTicket;
    private legacyUserOf;
    private static boxOf;
    private static describe;
}
