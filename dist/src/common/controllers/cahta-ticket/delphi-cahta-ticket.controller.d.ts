import { DelphiGenerateTicketDto } from 'src/common/dto/cahta-ticket/delphi-cahta-ticket.dto';
import { CahtaTicketService } from 'src/common/services/cahta-ticket/cahta-ticket.service';
export declare class DelphiCahtaTicketController {
    private readonly cahtaTicketService;
    constructor(cahtaTicketService: CahtaTicketService);
    generate(data: DelphiGenerateTicketDto): Promise<{
        ticket: string;
    }>;
}
