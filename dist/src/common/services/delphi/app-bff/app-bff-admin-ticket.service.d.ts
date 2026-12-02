import { DataSource } from "typeorm";
import { CahtaTicketService } from "src/common/services/cahta-ticket/cahta-ticket.service";
export declare class AdminTicketDeniedError extends Error {
}
export declare class AdminTicketMcmError extends Error {
}
export declare class AdminTicketBoxError extends Error {
}
export declare class AppBffAdminTicketService {
    private readonly dataSource;
    private readonly tickets;
    private readonly logger;
    private static readonly TICKET_UID_MAX;
    constructor(dataSource: DataSource, tickets: CahtaTicketService);
    openMenu(idMcm: number, idUsuario: number): Promise<{
        ticket: string;
        descr: string;
    }>;
    inspectionOpenFromPlatform(idMcm: number, admin: string, tag: number, expiresIntervalHours: number): Promise<{
        ticket: string;
        serialNumber: string;
        expiresAt: Date;
    }>;
    collect(idTransacao: number, idUsuario: number, tag: number): Promise<{
        ticket: string;
        descr: string;
    }>;
    collectFromPlatform(idTransacao: number, idUsuario: number | null, tag: number): Promise<{
        ticket: string;
        descr: string;
    }>;
    addItemFromPlatform(idTransacao: number, idUsuario: number | null, tag: number): Promise<{
        ticket: string;
        descr: string;
    }>;
    addItem(idTransacao: number, idUsuario: number, tag: number): Promise<{
        ticket: string;
        descr: string;
    }>;
    boxResolve(idTransacao: number, idUsuario: number, tag: number): Promise<{
        ticket: string;
        descr: string;
    }>;
    private forDelivery;
    private issue;
    private modulockerOf;
    private deliveryOf;
    private modulockerById;
    private validityOf;
    private static expiresAt;
    static hash(valor: number): string;
    private static uuidSemChaves;
    private ticketUid;
}
