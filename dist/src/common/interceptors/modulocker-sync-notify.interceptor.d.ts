import { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { ModulockerSyncWatchService } from 'src/common/services/delphi/condo-admin/sync-watch/modulocker-sync-watch.service';
export declare class ModulockerSyncNotifyInterceptor implements NestInterceptor {
    private readonly reflector;
    private readonly watches;
    private readonly logger;
    constructor(reflector: Reflector, watches: ModulockerSyncWatchService);
    intercept(context: ExecutionContext, next: CallHandler): Observable<unknown>;
    private watch;
    private labelOf;
}
