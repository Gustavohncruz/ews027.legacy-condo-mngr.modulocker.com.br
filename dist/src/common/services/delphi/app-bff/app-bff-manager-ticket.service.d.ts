import { DataSource } from "typeorm";
import { CahtaTicketService } from "src/common/services/cahta-ticket/cahta-ticket.service";
import { AppManagerTicketRequest, AppManagerTicketResult } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
export declare class ManagerTicketDeniedError extends Error {
}
export declare class ManagerTicketMcmError extends Error {
}
export declare class AppBffManagerTicketService {
    private readonly dataSource;
    private readonly tickets;
    private readonly logger;
    private static readonly VALIDITY_YEARS;
    private static readonly ACCESS_COUNT;
    private static readonly TICKET_UID_MAX;
    constructor(dataSource: DataSource, tickets: CahtaTicketService);
    issue(request: AppManagerTicketRequest): Promise<AppManagerTicketResult>;
    private isManager;
    private modulockerOf;
    private ticketUid;
}
