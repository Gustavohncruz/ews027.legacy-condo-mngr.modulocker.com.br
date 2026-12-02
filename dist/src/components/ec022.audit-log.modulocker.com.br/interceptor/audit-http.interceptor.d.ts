import { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { AuditLogModuleConfig } from '../interfaces/audit-log.config';
import { AuditLogProducer } from '../producer/audit-log.producer';
export declare class AuditHttpInterceptor implements NestInterceptor {
    private readonly reflector;
    private readonly config;
    private readonly producer;
    private readonly logger;
    constructor(reflector: Reflector, config: AuditLogModuleConfig, producer: AuditLogProducer);
    intercept(context: ExecutionContext, next: CallHandler): Observable<any>;
    private emit;
    private resolveDescription;
    private resolveEntityId;
    private resolvePath;
    private sanitize;
    private toRecord;
    private readPath;
}
