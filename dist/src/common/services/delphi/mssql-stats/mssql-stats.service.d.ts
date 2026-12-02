import { SqlMetricsDto } from 'src/common/dto/mssql-stats/mssql-stats.dto';
import { DataSource } from 'typeorm';
export declare class MssqlMetricsService {
    private readonly dataSource;
    constructor(dataSource: DataSource);
    private readonly SQL_TOTAL_SESSIONS;
    private readonly SQL_SESSIONS_BY_USER;
    private readonly SQL_TOTAL_LOCKS;
    private readonly SQL_LOCKS_BY_TYPE;
    private readonly SQL_TOP_HEAVY_QUERIES;
    private readonly SQL_TOP_LOGICAL_READS;
    private readonly SQL_TOP_WAITS;
    private readonly SQL_TABLE_SIZES;
    private readonly SQL_AVG_ELAPSED_TIME;
    getMetrics(): Promise<SqlMetricsDto>;
    private getSessionsMetrics;
    private getLocksMetrics;
    private getQueryMetrics;
    private getWaitStats;
    private getTableSizes;
}
