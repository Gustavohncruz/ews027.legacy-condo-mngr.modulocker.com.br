import { Response } from 'express';
import { DecodeTicketDto, GenerateTicketDto } from "src/common/dto/cahta-ticket/cahta-ticket.dto";
import { CahtaTicketService } from "src/common/services/cahta-ticket/cahta-ticket.service";
export declare class CahtaTicketController {
    private readonly cahtaTicketService;
    constructor(cahtaTicketService: CahtaTicketService);
    handleGenerate(data: GenerateTicketDto): Promise<{
        ticket: string;
    }>;
    handleDecode(data: DecodeTicketDto): Promise<GenerateTicketDto>;
    handleGenerateQrCode(data: GenerateTicketDto, res: Response): Promise<void>;
}
