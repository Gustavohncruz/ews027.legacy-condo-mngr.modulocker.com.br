import {
    CallHandler,
    ExecutionContext,
    Inject,
    Injectable,
    Logger,
    NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { AUDIT_HTTP_META, AUDIT_LOG_MODULE_CONFIG } from '../audit-log.constants';
import { UserSessionContext } from '../context/user-session.context';
import { AuditLogModuleConfig } from '../interfaces/audit-log.config';
import { IAuditLog } from '../interfaces/audit-log.interface';
import { AuditLogProducer } from '../producer/audit-log.producer';
import {
    AuditHttpDescription,
    AuditHttpEntityIdResolver,
    AuditHttpOptions,
} from '../decorator/audit-http.decorator';

@Injectable()
export class AuditHttpInterceptor implements NestInterceptor {

    private readonly logger = new Logger(AuditHttpInterceptor.name);

    constructor(
        private readonly reflector: Reflector,
        @Inject(AUDIT_LOG_MODULE_CONFIG)
        private readonly config: AuditLogModuleConfig,
        private readonly producer: AuditLogProducer,
    ) { }

    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {

        if (context.getType() !== 'http') return next.handle();

        const options = this.reflector.get<AuditHttpOptions>(
            AUDIT_HTTP_META,
            context.getHandler(),
        );
        if (!options) return next.handle();

        const request = context.switchToHttp().getRequest();

        return next.handle().pipe(
            tap((response) => this.emit(options, request, response, null)),
            catchError((err) => {
                this.emit(options, request, null, err);
                return throwError(() => err);
            }),
        );
    }

    private emit(
        options: AuditHttpOptions,
        request: any,
        response: any,
        error: any,
    ): void {

        const session = UserSessionContext.get();
        if (!session) return;

        const description = this.resolveDescription(options.description, request, response);
        const entityId = this.resolveEntityId(options.entityIdFrom, request, response);
        const requestBody = this.sanitize(request?.body, options.ignoreFields);
        const responseStatus = error
            ? (error?.status ?? 500)
            : (request?.res?.statusCode ?? null);

        const payload: IAuditLog = {
            operation: options.operation,
            serviceName: this.config.serviceName,
            entity: options.entity,
            entityId: entityId ?? null,
            userId: session.userId,
            userName: session.userName,
            userEmail: session.userEmail ?? null,
            userRole: session.userRole ?? null,
            from: null,
            to: options.captureResponse && !error ? this.toRecord(response) : null,
            changed: null,
            occurredAt: new Date().toISOString(),
            description,
            httpMethod: request?.method ?? null,
            httpPath: this.resolvePath(request),
            requestBody,
            responseStatus,
        };

        this.producer.publish(payload).catch((err) => {
            this.logger.error(
                `Falha ao publicar audit HTTP [${options.entity}/${options.operation}]: ${err?.message ?? err}`,
            );
        });
    }

    private resolveDescription(
        description: AuditHttpDescription,
        request: any,
        response: any,
    ): string {

        if (typeof description === 'function') {
            try {
                return description(request, response) ?? '';
            } catch (err) {
                this.logger.warn(`Falha ao resolver description dinâmica: ${err?.message ?? err}`);
                return '';
            }
        }
        return description ?? '';
    }

    private resolveEntityId(
        resolver: AuditHttpEntityIdResolver | undefined,
        request: any,
        response: any,
    ): string | null {

        if (!resolver) return null;

        if (typeof resolver === 'function') {
            try {
                const value = resolver(request, response);
                return value != null ? String(value) : null;
            } catch (err) {
                this.logger.warn(`Falha ao resolver entityIdFrom: ${err?.message ?? err}`);
                return null;
            }
        }

        const value = this.readPath(request, resolver);
        return value != null ? String(value) : null;
    }

    private resolvePath(request: any): string | null {
        return request?.originalUrl ?? request?.url ?? request?.route?.path ?? null;
    }

    private sanitize(
        body: any,
        ignoreFields: string[] | undefined,
    ): Record<string, any> | null {

        if (body == null) return null;
        if (typeof body !== 'object') return { value: body };

        const ignore = new Set(ignoreFields ?? []);
        const out: Record<string, any> = {};
        for (const key of Object.keys(body)) {
            if (ignore.has(key)) continue;
            out[key] = body[key];
        }
        return out;
    }

    private toRecord(value: any): Record<string, any> | null {
        if (value == null) return null;
        if (typeof value !== 'object') return { value };
        return value;
    }

    private readPath(source: any, path: string): any {
        if (!source || !path) return undefined;
        return path.split('.').reduce((acc, key) => (acc == null ? acc : acc[key]), source);
    }
}
