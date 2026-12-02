import { SetMetadata } from '@nestjs/common';
import { AUDIT_HTTP_META } from '../audit-log.constants';
import { AuditOperation } from '../interfaces/audit-log.interface';

export type AuditHttpDescription =
    | string
    | ((request: any, response: any) => string);

export type AuditHttpEntityIdResolver =
    | string
    | ((request: any, response: any) => string | null | undefined);

export interface AuditHttpOptions {
    operation: AuditOperation;
    entity: string;
    description: AuditHttpDescription;
    entityIdFrom?: AuditHttpEntityIdResolver;
    ignoreFields?: string[];
    captureResponse?: boolean;
}

export const AuditHttp = (options: AuditHttpOptions): MethodDecorator =>
    SetMetadata(AUDIT_HTTP_META, options);
