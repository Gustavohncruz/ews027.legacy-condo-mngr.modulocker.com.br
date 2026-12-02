import {
    CallHandler,
    ExecutionContext,
    Inject,
    Injectable,
    NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { AUDIT_LOG_MODULE_CONFIG } from '../audit-log.constants';
import { UserSessionContext } from '../context/user-session.context';
import { AuditLogModuleConfig } from '../interfaces/audit-log.config';
import { ISessionSnapshot } from '../interfaces/session-snapshot.interface';

@Injectable()
export class AuditContextInterceptor implements NestInterceptor {

    constructor(
        @Inject(AUDIT_LOG_MODULE_CONFIG)
        private readonly config: AuditLogModuleConfig,
    ) { }

    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {

        if (context.getType() !== 'http') {
            return next.handle();
        }

        const request = context.switchToHttp().getRequest();
        const session = this.resolveSession(request);

        if (!session) {
            return next.handle();
        }

        return new Observable((observer) => {
            UserSessionContext.run(session, () => {
                next.handle().subscribe({
                    next: (value) => observer.next(value),
                    error: (err) => observer.error(err),
                    complete: () => observer.complete(),
                });
            });
        });
    }

    private resolveSession(request: any): ISessionSnapshot | null {

        if (this.config.extractSession) {
            return this.config.extractSession(request);
        }

        const raw =
            request?.['user-session'] ??
            request?.user ??
            request?.session?.user ??
            null;

        if (!raw) return null;

        const userId = raw.userId ?? raw.id ?? raw.sub ?? null;
        const userName = raw.userName ?? raw.name ?? raw.username ?? null;

        if (!userId || !userName) return null;

        return {
            userId: String(userId),
            userName: String(userName),
            userEmail: raw.userEmail ?? raw.email ?? null,
            userRole: raw.userRole ?? raw.role ?? raw.accountType ?? null,
        };
    }
}
