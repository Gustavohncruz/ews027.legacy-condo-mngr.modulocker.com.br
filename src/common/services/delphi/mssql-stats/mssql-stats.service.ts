import { Injectable } from '@nestjs/common';
import { SqlMetricsDto, SqlLocksDto, SqlQueryStatsDto, SqlSessionsDto, SqlTableSizesDto, SqlWaitStatsDto } from 'src/common/dto/mssql-stats/mssql-stats.dto';
import { DataSource } from 'typeorm';

@Injectable()
export class MssqlMetricsService {

  constructor(
    private readonly dataSource: DataSource
  ) {}

  // ─── SQL DECLARATIONS ────────────────────────────────────────────────

  private readonly SQL_TOTAL_SESSIONS = `SELECT COUNT(*) AS total FROM sys.dm_exec_sessions`;
  private readonly SQL_SESSIONS_BY_USER = `
    SELECT login_name AS login, COUNT(*) AS count
    FROM sys.dm_exec_sessions
    GROUP BY login_name
  `;
  private readonly SQL_TOTAL_LOCKS = `SELECT COUNT(*) AS total FROM sys.dm_tran_locks`;
  private readonly SQL_LOCKS_BY_TYPE = `
    SELECT resource_type AS type, COUNT(*) AS count
    FROM sys.dm_tran_locks
    GROUP BY resource_type
  `;
  private readonly SQL_TOP_HEAVY_QUERIES = `
    SELECT TOP 5 
      qs.total_elapsed_time / qs.execution_count AS avgTimeMs,
      st.text AS queryText
    FROM sys.dm_exec_query_stats qs
    CROSS APPLY sys.dm_exec_sql_text(qs.sql_handle) st
    ORDER BY avgTimeMs DESC
  `;
  private readonly SQL_TOP_LOGICAL_READS = `
    SELECT TOP 5 
      qs.total_logical_reads AS logicalReads,
      st.text AS queryText
    FROM sys.dm_exec_query_stats qs
    CROSS APPLY sys.dm_exec_sql_text(qs.sql_handle) st
    ORDER BY logicalReads DESC
  `;
  private readonly SQL_TOP_WAITS = `
    SELECT TOP 10
      wait_type AS waitType,
      wait_time_ms / 1000.0 AS waitTimeSec,
      waiting_tasks_count AS taskCount
    FROM sys.dm_os_wait_stats
    ORDER BY wait_time_ms DESC
  `;
  private readonly SQL_TABLE_SIZES = `
    SELECT 
      t.NAME AS name,
      SUM(p.rows) AS rows,
      SUM(a.total_pages) * 8 AS totalKb,
      SUM(a.data_pages) * 8 AS dataKb
    FROM sys.tables t
    INNER JOIN sys.indexes i ON t.OBJECT_ID = i.object_id
    INNER JOIN sys.partitions p ON i.object_id = p.OBJECT_ID AND i.index_id = p.index_id
    INNER JOIN sys.allocation_units a ON p.partition_id = a.container_id
    GROUP BY t.NAME
    ORDER BY totalKb DESC
  `;
  private readonly SQL_AVG_ELAPSED_TIME = `
    SELECT AVG(total_elapsed_time) AS averageElapsedTimeMs
    FROM sys.dm_exec_requests
  `;

  // ─── PUBLIC ──────────────────────────────────────────────────────────

  async getMetrics(): Promise<SqlMetricsDto> {
    const [sessions, locks, queries, waits, tables] = await Promise.all([
      this.getSessionsMetrics(),
      this.getLocksMetrics(),
      this.getQueryMetrics(),
      this.getWaitStats(),
      this.getTableSizes(),
    ]);

    return {
      sessions,
      locks,
      queries,
      waits,
      tables,
    };
  }

  // ─── PRIVATE HELPERS ─────────────────────────────────────────────────

  private async getSessionsMetrics(): Promise<SqlSessionsDto> {
    const manager = this.dataSource.manager;
    const total = await manager.query(this.SQL_TOTAL_SESSIONS);
    const byUser = await manager.query(this.SQL_SESSIONS_BY_USER);

    return {
      totalSessions: parseInt(total[0].total),
      sessionsByUser: byUser.map((s: any) => ({
        login: s.login,
        count: parseInt(s.count),
      })),
    };
  }

  private async getLocksMetrics(): Promise<SqlLocksDto> {
    const manager = this.dataSource.manager;
    const total = await manager.query(this.SQL_TOTAL_LOCKS);
    const byType = await manager.query(this.SQL_LOCKS_BY_TYPE);

    return {
      totalLocks: parseInt(total[0].total),
      locksByType: byType.map((l: any) => ({
        type: l.type,
        count: parseInt(l.count),
      })),
    };
  }

  private async getQueryMetrics(): Promise<SqlQueryStatsDto> {
    const manager = this.dataSource.manager;
    const [heavy, reads, avg] = await Promise.all([
      manager.query(this.SQL_TOP_HEAVY_QUERIES),
      manager.query(this.SQL_TOP_LOGICAL_READS),
      manager.query(this.SQL_AVG_ELAPSED_TIME),
    ]);

    return {
      averageElapsedTimeMs: parseInt(avg[0].averageElapsedTimeMs || 0),
      topHeavyQueries: heavy.map((q: any) => ({
        avgTimeMs: parseInt(q.avgTimeMs),
        queryText: q.queryText,
      })),
      topLogicalReads: reads.map((q: any) => ({
        logicalReads: parseInt(q.logicalReads),
        queryText: q.queryText,
      })),
    };
  }

  private async getWaitStats(): Promise<SqlWaitStatsDto> {
    const manager = this.dataSource.manager;
    const waits = await manager.query(this.SQL_TOP_WAITS);
    return {
      topWaits: waits.map((w: any) => ({
        waitType: w.waitType,
        waitTimeSec: parseFloat(w.waitTimeSec),
        taskCount: parseInt(w.taskCount),
      })),
    };
  }

  private async getTableSizes(): Promise<SqlTableSizesDto> {
    const manager = this.dataSource.manager;
    const result = await manager.query(this.SQL_TABLE_SIZES);
    return {
      tableSizes: result.map((t: any) => ({
        name: t.name,
        rows: parseInt(t.rows),
        totalKb: parseInt(t.totalKb),
        dataKb: parseInt(t.dataKb),
      })),
    };
  }
}
