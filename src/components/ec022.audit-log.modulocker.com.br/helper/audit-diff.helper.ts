import { ColumnMetadata } from 'typeorm/metadata/ColumnMetadata';

export interface DiffResult {
    from: Record<string, any>;
    to: Record<string, any>;
    changed: Record<string, { from: any; to: any }>;
}

export class AuditDiffHelper {

    static project(
        entity: any,
        columns: ColumnMetadata[],
        ignoreFields: string[] = [],
    ): Record<string, any> {

        if (!entity) return null;
        const out: Record<string, any> = {};
        for (const col of columns) {
            const name = col.propertyName;
            if (ignoreFields.includes(name)) continue;
            const value = entity[name];
            if (value === undefined) continue;
            out[name] = this.safe(value);
        }
        return out;
    }

    static diff(
        before: any,
        after: any,
        updatedColumns: ColumnMetadata[],
        allColumns: ColumnMetadata[],
        ignoreFields: string[] = [],
    ): DiffResult {

        const changed: Record<string, { from: any; to: any }> = {};

        for (const col of updatedColumns) {
            const name = col.propertyName;
            if (ignoreFields.includes(name)) continue;
            const fromVal = this.safe(before?.[name]);
            const toVal = this.safe(after?.[name]);
            if (this.isEqual(fromVal, toVal)) continue;
            changed[name] = { from: fromVal, to: toVal };
        }

        return {
            from: this.project(before, allColumns, ignoreFields),
            to: this.project(after, allColumns, ignoreFields),
            changed,
        };
    }

    private static safe(value: any): any {
        if (value === null || value === undefined) return value;
        if (value instanceof Date) return value.toISOString();
        if (typeof value === 'bigint') return value.toString();
        if (Buffer.isBuffer?.(value)) return `[buffer:${value.length}]`;
        return value;
    }

    private static isEqual(a: any, b: any): boolean {
        if (a === b) return true;
        if (a === null || b === null) return false;
        if (typeof a !== typeof b) return false;
        if (typeof a === 'object') return JSON.stringify(a) === JSON.stringify(b);
        return false;
    }
}
