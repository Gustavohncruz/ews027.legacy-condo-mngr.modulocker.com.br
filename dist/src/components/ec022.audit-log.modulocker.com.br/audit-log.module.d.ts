import { DynamicModule } from '@nestjs/common';
import { AuditLogModuleConfig } from './interfaces/audit-log.config';
export declare class AuditLogProducerModule {
    static forRoot(config: AuditLogModuleConfig): DynamicModule;
    private static buildRegistry;
    private static resolveUri;
}
