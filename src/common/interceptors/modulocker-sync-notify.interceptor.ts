import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, mergeMap } from 'rxjs';
import { AUDIT_HTTP_META } from 'src/components/ec022.audit-log.modulocker.com.br';
import { AuditHttpOptions } from 'src/components/ec022.audit-log.modulocker.com.br/decorator/audit-http.decorator';
import { IAuthUser } from 'src/components/ec011.services-auth.modulocker.com.br/interfaces/IAuthUser.interface';
import { AccountTypes } from 'src/components/ec010.types.modulocker.com.br/account/account-types.enum';
import { ModulockerDispatchTracker, TrackedDispatch } from 'src/common/services/delphi/condo-admin/modulocker-dispatch-tracker';
import { ModulockerSyncWatchService } from 'src/common/services/delphi/condo-admin/sync-watch/modulocker-sync-watch.service';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Acompanha até o modulocker os avisos que uma escrita da gestão do
 * condomínio deixou na fila do Delphi, para avisar no sininho de quem a fez.
 *
 * Só depois da resposta de sucesso: escrita que falhou desfez o aviso junto. A
 * falha do acompanhamento não muda a resposta — a operação já aconteceu.
 *
 * O texto do aviso é a descrição do `@AuditHttp` da rota, a mesma do log de
 * auditoria.
 */
@Injectable()
export class ModulockerSyncNotifyInterceptor implements NestInterceptor {

    private readonly logger = new Logger(ModulockerSyncNotifyInterceptor.name);

    constructor(
        private readonly reflector: Reflector,
        private readonly watches: ModulockerSyncWatchService,
    ) { }

    intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {

        const request = context.switchToHttp().getRequest();

        if (request?.method === 'GET') return next.handle();

        const dispatches: TrackedDispatch[] = [];

        return new Observable<unknown>((subscriber) =>
            ModulockerDispatchTracker.run(dispatches, () => next.handle().subscribe(subscriber)),
        ).pipe(mergeMap(async (response) => {
            await this.watch(context, request, response, dispatches);
            return response;
        }));
    }

    private async watch(context: ExecutionContext, request: any, response: unknown, dispatches: TrackedDispatch[]): Promise<void> {

        const user: IAuthUser | undefined = request?.user;

        if (!dispatches.length || !UUID.test(user?.id ?? '')) return;

        try {

            await this.watches.start({
                requesterUserId: user.id.toLowerCase(),
                scopeCondoIds: user.accountType === AccountTypes.condomanager
                    ? (user.condoIds ?? []).map((id) => String(id).toLowerCase())
                    : undefined,
                label: this.labelOf(context, request, response),
                dispatches,
            });

        } catch (error) {

            this.logger.error(
                `Operação gravada, mas o acompanhamento até o modulocker não começou -> ${error instanceof Error ? error.stack ?? error.message : error}`,
            );
        }
    }

    private labelOf(context: ExecutionContext, request: any, response: unknown): string {

        const audit = this.reflector.get<AuditHttpOptions>(AUDIT_HTTP_META, context.getHandler());
        const description = typeof audit?.description === 'function'
            ? audit.description(request, response)
            : audit?.description;

        return description || `${request?.method} ${request?.route?.path ?? request?.url}`;
    }
}
