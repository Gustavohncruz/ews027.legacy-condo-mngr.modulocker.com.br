export declare class SqlSessionsDto {
    totalSessions: number;
    sessionsByUser: {
        login: string;
        count: number;
    }[];
}
export declare class SqlLocksDto {
    totalLocks: number;
    locksByType: {
        type: string;
        count: number;
    }[];
}
export declare class SqlQueryStatsDto {
    averageElapsedTimeMs: number;
    topHeavyQueries: {
        avgTimeMs: number;
        queryText: string;
    }[];
    topLogicalReads: {
        logicalReads: number;
        queryText: string;
    }[];
}
export declare class SqlWaitStatsDto {
    topWaits: {
        waitType: string;
        waitTimeSec: number;
        taskCount: number;
    }[];
}
export declare class SqlTableSizesDto {
    tableSizes: {
        name: string;
        rows: number;
        totalKb: number;
        dataKb: number;
    }[];
}
export declare class SqlMetricsDto {
    sessions: SqlSessionsDto;
    locks: SqlLocksDto;
    queries: SqlQueryStatsDto;
    waits: SqlWaitStatsDto;
    tables: SqlTableSizesDto;
}
