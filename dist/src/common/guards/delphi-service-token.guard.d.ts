import { CanActivate, ExecutionContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
export declare const DELPHI_SERVICE_TOKEN_HEADER = "x-delphi-token";
export declare class DelphiServiceTokenGuard implements CanActivate {
    private readonly configService;
    private readonly logger;
    constructor(configService: ConfigService);
    canActivate(context: ExecutionContext): boolean;
}
