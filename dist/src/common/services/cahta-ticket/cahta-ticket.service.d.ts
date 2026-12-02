import { GenerateTicketDto, DecodeTicketDto } from '../../dto/cahta-ticket/cahta-ticket.dto';
export declare class CahtaTicketService {
    private readonly logger;
    generate(data: GenerateTicketDto): Promise<{
        ticket: string;
    }>;
    decode(data: DecodeTicketDto): Promise<GenerateTicketDto>;
    private buildCbmp;
    private extractDtoFromCbmp;
    private timestampFromIso;
    private hexToIso;
    private byteToTime;
    private timeToByte;
    private endTimeToByte;
    private encryptAesCbc;
    private decryptAesCbc;
    private stripManualPadding;
}
