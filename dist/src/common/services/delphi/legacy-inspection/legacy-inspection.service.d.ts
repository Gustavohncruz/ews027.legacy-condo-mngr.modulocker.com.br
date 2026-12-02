import { DataSource } from "typeorm";
import { AppBffAdminTicketService } from "../app-bff/app-bff-admin-ticket.service";
import { BusWppMessageService } from "src/components/ec016.message.bus.modulocker.com.br/wpp-message/wpp-message.service";
export declare class LegacyInspectionNotFoundError extends Error {
}
export interface LegacyInspectionRequest {
    serialNumber: string;
    tag: number;
    expiresIntervalHours: number;
}
export interface LegacyInspectionTicket {
    ticket: string;
    serialNumber: string;
    expiresAt: string;
}
export declare class LegacyInspectionService {
    private readonly dataSource;
    private readonly ticketService;
    private readonly wpp;
    private readonly logger;
    constructor(dataSource: DataSource, ticketService: AppBffAdminTicketService, wpp: BusWppMessageService);
    open(request: LegacyInspectionRequest, adminId: string, scopedCondoIds?: string[]): Promise<LegacyInspectionTicket>;
    openByWhatsapp(request: LegacyInspectionRequest, recipient: {
        phone: string;
    }, adminId: string, scopedCondoIds?: string[]): Promise<{
        serialNumber: string;
        expiresAt: string;
    }>;
    private mcmOf;
}
