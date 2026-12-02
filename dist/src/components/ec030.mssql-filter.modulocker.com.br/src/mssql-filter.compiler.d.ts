import { CompiledFilter, DescribedCatalog, MssqlFilterSpec, MssqlSearchRequest } from './mssql-filter.types';
export declare class MssqlFilterCompiler {
    private readonly spec;
    private readonly byName;
    constructor(spec: MssqlFilterSpec);
    describe(): DescribedCatalog;
    compile(request: MssqlSearchRequest, seedParams?: unknown[]): CompiledFilter;
    private compileText;
    private compileTextColumn;
    private compileClause;
    private compileArrayClause;
    private coerce;
    private compileOrder;
    private resolveLimit;
    private resolveOffset;
    private static direction;
    private static escapeLike;
}
