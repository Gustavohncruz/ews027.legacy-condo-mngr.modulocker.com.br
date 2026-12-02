import { IsOptional, IsString } from 'class-validator';
import { GenerateTicketDto } from './cahta-ticket.dto';

/**
 * O corpo que o `GetQRCode` do Delphi ja manda ao `AccessLayer`: o `TTicket`
 * serializado (`VO/VO.RegisterMCM.pas`), sem mudar nenhum campo.
 *
 * A unica diferenca para o {@link GenerateTicketDto} e o `magic`: o Delphi
 * sempre manda a propriedade, vazia. `@IsOptional` so pula `null`/`undefined`,
 * e a string vazia cairia no `@IsHexadecimal` com 400. A magic word nao vem de
 * fora em nenhum dos dois casos — o servico a calcula.
 */
export class DelphiGenerateTicketDto extends GenerateTicketDto {
    @IsString()
    @IsOptional()
    magic?: string;
}
