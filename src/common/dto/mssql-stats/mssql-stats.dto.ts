
export class SqlSessionsDto {
  totalSessions: number;
  sessionsByUser: { login: string; count: number }[];
}

export class SqlLocksDto {
  totalLocks: number;
  locksByType: { type: string; count: number }[];
}

export class SqlQueryStatsDto {
  averageElapsedTimeMs: number;
  topHeavyQueries: { avgTimeMs: number; queryText: string }[];
  topLogicalReads: { logicalReads: number; queryText: string }[];
}

export class SqlWaitStatsDto {

  topWaits: { waitType: string; waitTimeSec: number; taskCount: number }[];
}

export class SqlTableSizesDto {

  tableSizes: {
    name: string;
    rows: number;
    totalKb: number;
    dataKb: number;
  }[];
}

export class SqlMetricsDto {
  sessions: SqlSessionsDto;
  locks: SqlLocksDto;
  queries: SqlQueryStatsDto;
  waits: SqlWaitStatsDto;
  tables: SqlTableSizesDto;
}
