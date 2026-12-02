import { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { AuditLogModuleConfig } from '../interfaces/audit-log.config';
export declare class AuditContextInterceptor implements NestInterceptor {
    private readonly config;
    constructor(config: AuditLogModuleConfig);
    intercept(context: ExecutionContext, next: CallHandler): Observable<any>;
    private resolveSession;
}
