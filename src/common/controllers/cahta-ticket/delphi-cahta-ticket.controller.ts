import { Body, Controller, HttpCode, HttpException, Post, UseGuards } from '@nestjs/common';
import { CAHTA_QRCODE_CONN_ID } from 'src/common/constants/admin-ticket.constants';
import { DelphiGenerateTicketDto } from 'src/common/dto/cahta-ticket/delphi-cahta-ticket.dto';
import { DelphiServiceTokenGuard } from 'src/common/guards/delphi-service-token.guard';
import { CahtaTicketService } from 'src/common/services/cahta-ticket/cahta-ticket.service';

/**
 * O gerador de ticket cahta para os servicos Delphi.
 *
 * Substitui o `PATCH /api_ticket/v1/AccessLayer/` (o `cbsp-creator`) que o
 * `GetQRCode` chama quando o MCM tem `PROTOBUFFER = 0`. O corpo e o mesmo
 * `TTicket` e a resposta e o mesmo `{ ticket }` que o Delphi le
 * (`lJSON.S['ticket']`): no Delphi muda so o endereco e o header do token.
 *
 * Sem chamada de rede: o ticket sai do {@link CahtaTicketService}, o mesmo que
 * o app-bff ja usa para as credenciais do gestor.
 *
 * O `connID` que o Delphi manda (o `MLMCM.CONNID` do armario) e ignorado: o
 * parque inteiro decifra com a mesma chave, {@link CAHTA_QRCODE_CONN_ID}
 * (`CahtaCrypto::DEFAULT_CONN_ID` no equipamento). Repassar o do armario
 * cifraria o ticket com outra chave sempre que o cadastro divergisse.
 */
@UseGuards(DelphiServiceTokenGuard)
@Controller({
    path: 'delphi/cahta-ticket',
    version: '1',
})
export class DelphiCahtaTicketController {

    constructor(
        private readonly cahtaTicketService: CahtaTicketService,
    ) {}

    @Post()
    @HttpCode(200)
    async generate(@Body() data: DelphiGenerateTicketDto): Promise<{ ticket: string }> {
        try {
            return await this.cahtaTicketService.generate({ ...data, connID: CAHTA_QRCODE_CONN_ID });
        } catch (err) {
            throw new HttpException(err?.message ?? 'Erro ao gerar o ticket', err?.status ?? 400);
        }
    }
}
