import { CanActivate, ExecutionContext, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { timingSafeEqual } from 'crypto';

export const DELPHI_SERVICE_TOKEN_HEADER = 'x-delphi-token';

/**
 * @brief Autentica os servicos Delphi (8090, 5001, 5000) pelo token do
 *        ambiente (`DELPHI_SERVICE_TOKEN`), no header `X-Delphi-Token`.
 *
 * O Delphi nao tem sessao da plataforma: e um servico chamando outro. Sem token
 * configurado no ambiente, recusa tudo — melhor o QR falhar com 401 do que a
 * rota ficar aberta.
 */
@Injectable()
export class DelphiServiceTokenGuard implements CanActivate {

    private readonly logger = new Logger(DelphiServiceTokenGuard.name);

    constructor(
        private readonly configService: ConfigService,
    ) {}

    canActivate(context: ExecutionContext): boolean {
        const expected = this.configService.get<string>('DELPHI_SERVICE_TOKEN');
        const request = context.switchToHttp().getRequest<Request>();
        const received = request.headers[DELPHI_SERVICE_TOKEN_HEADER];

        if (!expected) {
            this.logger.error('DELPHI_SERVICE_TOKEN nao configurado: rota do Delphi recusada');
            throw new UnauthorizedException('Token do Delphi nao configurado no ambiente');
        }

        if (typeof received !== 'string' || received.length === 0) {
            throw new UnauthorizedException('Token do Delphi ausente (header X-Delphi-Token)');
        }

        const a = Buffer.from(received);
        const b = Buffer.from(expected);

        if (a.length !== b.length || !timingSafeEqual(a, b)) {
            this.logger.warn(`Token do Delphi invalido (ip=${request.ip})`);
            throw new UnauthorizedException('Token do Delphi invalido');
        }

        return true;
    }
}
