import { Body, Controller, HttpException, Post, Res } from "@nestjs/common";
import { Response } from 'express';
import * as QRCode from 'qrcode';
import { DecodeTicketDto, GenerateTicketDto } from "src/common/dto/cahta-ticket/cahta-ticket.dto";
import { CahtaTicketService } from "src/common/services/cahta-ticket/cahta-ticket.service";

@Controller({
    path: 'cahta-ticket',
    version: '1'
})
export class CahtaTicketController {

    constructor(
        private readonly cahtaTicketService: CahtaTicketService,
    ){}

    @Post('generate')
    async handleGenerate(@Body() data: GenerateTicketDto) {
        try {
            return await this.cahtaTicketService.generate(data);
        } catch(err){
            throw new HttpException(err?.message ?? 'Erro ao processar requisição', err?.status ?? 400);
        }        
    }

    @Post('decode')
    async handleDecode(@Body() data: DecodeTicketDto) {
        try {
            return await this.cahtaTicketService.decode(data);
        } catch(err){
            throw new HttpException(err?.message ?? 'Erro ao processar requisição', err?.status ?? 400);
        }
    }

    /**
     * @brief Gera um ticket e retorna sua versão em QR Code como imagem PNG
     * @param data 
     * @param res 
     */
    @Post('generate/qrcode')
    async handleGenerateQrCode(@Body() data: GenerateTicketDto, @Res() res: Response) {
        try {
            const result = await this.cahtaTicketService.generate(data);
            const ticket = result?.ticket;

            if (!ticket) {
                throw new HttpException('Ticket não gerado', 500);
            }

            const qrImageBuffer = await QRCode.toBuffer(ticket, { type: 'png' });

            res.setHeader('Content-Type', 'image/png');
            res.send(qrImageBuffer);

        } catch(err){
            throw new HttpException(err?.message ?? 'Erro ao gerar QR Code', err?.status ?? 400);
        }
    }
}
