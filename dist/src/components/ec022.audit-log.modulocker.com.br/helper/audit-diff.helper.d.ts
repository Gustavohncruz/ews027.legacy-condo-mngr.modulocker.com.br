import { ColumnMetadata } from 'typeorm/metadata/ColumnMetadata';
export interface DiffResult {
    from: Record<string, any>;
    to: Record<string, any>;
    changed: Record<string, {
        from: any;
        to: any;
    }>;
}
export declare class AuditDiffHelper {
    static project(entity: any, columns: ColumnMetadata[], ignoreFields?: string[]): Record<string, any>;
    static diff(before: any, after: any, updatedColumns: ColumnMetadata[], allColumns: ColumnMetadata[], ignoreFields?: string[]): DiffResult;
    private static safe;
    private static isEqual;
}
