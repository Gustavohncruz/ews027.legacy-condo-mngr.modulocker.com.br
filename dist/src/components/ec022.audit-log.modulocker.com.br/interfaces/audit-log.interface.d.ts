export declare enum AuditOperation {
    CREATE = "CREATE",
    UPDATE = "UPDATE",
    REMOVE = "REMOVE",
    ACTION = "ACTION",
    READ = "READ"
}
export interface IAuditLog {
    operation: AuditOperation;
    serviceName: string;
    entity: string;
    entityId: string | null;
    userId: string;
    userName: string;
    userEmail?: string | null;
    userRole?: string | null;
    from: Record<string, any> | null;
    to: Record<string, any> | null;
    changed: Record<string, any> | null;
    occurredAt: string;
    description?: string | null;
    httpMethod?: string | null;
    httpPath?: string | null;
    requestBody?: Record<string, any> | null;
    responseStatus?: number | null;
}
