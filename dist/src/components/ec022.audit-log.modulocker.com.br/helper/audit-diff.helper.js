"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditDiffHelper = void 0;
class AuditDiffHelper {
    static project(entity, columns, ignoreFields = []) {
        if (!entity)
            return null;
        const out = {};
        for (const col of columns) {
            const name = col.propertyName;
            if (ignoreFields.includes(name))
                continue;
            const value = entity[name];
            if (value === undefined)
                continue;
            out[name] = this.safe(value);
        }
        return out;
    }
    static diff(before, after, updatedColumns, allColumns, ignoreFields = []) {
        const changed = {};
        for (const col of updatedColumns) {
            const name = col.propertyName;
            if (ignoreFields.includes(name))
                continue;
            const fromVal = this.safe(before?.[name]);
            const toVal = this.safe(after?.[name]);
            if (this.isEqual(fromVal, toVal))
                continue;
            changed[name] = { from: fromVal, to: toVal };
        }
        return {
            from: this.project(before, allColumns, ignoreFields),
            to: this.project(after, allColumns, ignoreFields),
            changed,
        };
    }
    static safe(value) {
        if (value === null || value === undefined)
            return value;
        if (value instanceof Date)
            return value.toISOString();
        if (typeof value === 'bigint')
            return value.toString();
        if (Buffer.isBuffer?.(value))
            return `[buffer:${value.length}]`;
        return value;
    }
    static isEqual(a, b) {
        if (a === b)
            return true;
        if (a === null || b === null)
            return false;
        if (typeof a !== typeof b)
            return false;
        if (typeof a === 'object')
            return JSON.stringify(a) === JSON.stringify(b);
        return false;
    }
}
exports.AuditDiffHelper = AuditDiffHelper;
//# sourceMappingURL=audit-diff.helper.js.map