import { AuditOperation } from './audit-log.interface';
import { ISessionSnapshot } from './session-snapshot.interface';

export interface AuditableEntry {
    entity: Function;
    events: AuditOperation[];
    ignoreFields?: string[];
    entityName?: string;
    idField?: string;
    description?: string;
}

export interface AuditLogRabbitConfig {
    uri?: string;
    exchange?: string;
    connectionName?: string;
}

export interface AuditLogModuleConfig {
    serviceName: string;
    entities: AuditableEntry[];
    rabbit?: AuditLogRabbitConfig;
    extractSession?: (request: any) => ISessionSnapshot | null;
    /**
     * A conexao em que o subscriber se registra.
     *
     * Ausente, vale a conexao padrao — que e o caso de quem tem uma so. Servico
     * que registra a conexao **com nome** e nao declara nenhuma padrao precisa
     * informa-lo aqui, senao o subscriber pede um token que nao existe e a
     * aplicacao nao sobe.
     */
    dataSourceName?: string;
}
