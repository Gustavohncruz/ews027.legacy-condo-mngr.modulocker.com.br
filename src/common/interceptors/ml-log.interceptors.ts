import { CallHandler, ExecutionContext, Injectable, NestInterceptor, Logger, } from '@nestjs/common';
import { Observable, catchError } from 'rxjs';
import { throwError } from 'rxjs';

@Injectable()
export class RpcErrorLoggerInterceptor implements NestInterceptor {
    private readonly logger = new Logger('RPC');

    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const rpcContext = context.switchToRpc();
        const data = rpcContext.getData();
        const pattern = rpcContext.getContext();

        return next.handle().pipe(
            catchError((err) => {
                this.logger.error(
                    `Erro no pattern: ${JSON.stringify(pattern)}\nDados: ${JSON.stringify(data)}\nErro: ${err?.message || err}`,
                    err?.stack,
                );
                return throwError(() => err);
            }),
        );
    }
}
