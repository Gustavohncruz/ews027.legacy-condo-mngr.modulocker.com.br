import Redis from "ioredis";
import { DataSource } from "typeorm";
import { BusLegacyStatusCachedService } from "src/components/ec016.message.bus.modulocker.com.br/ews005/legacy-status-cached/legacy-status-cached.service";
export declare const KPI_PERIODS: {
    readonly '24h': 24;
    readonly '7d': number;
    readonly '15d': number;
    readonly '30d': number;
};
export type KpiPeriod = keyof typeof KPI_PERIODS;
export declare const KPI_DEFAULT_PERIOD: KpiPeriod;
export declare const PICKUP_BINS: readonly [15, 30, 60, 120, 240, 480, 720, 1440, 2880, 4320, 7200, 10080];
export declare const BACKLOG_AGE_BINS: readonly [24, 72, 168, 360, 720];
export interface KpiPeriodCounts {
    delivered: number;
    picked: number;
    collected: number;
    canceled: Record<string, number>;
}
export interface KpiPeriodData {
    current: KpiPeriodCounts;
    previous: KpiPeriodCounts;
    expiredNow: number;
    doorOpenNow: number;
    pickupMinutesSum: number;
    pickupCount: number;
    pickupHistogram: number[];
    heatmap: {
        deliveries: Record<string, number>;
        pickups: Record<string, number>;
    };
    deliveredBySize: Record<string, number>;
    boxesUsed: number;
    recipients: number;
    carriers: Array<{
        carrier: number;
        deliveryMode: number;
        delivered: number;
        picked: number;
        pickupMinutesSum: number;
        pickupCount: number;
    }>;
    topRecipients: {
        byVolume: KpiRecipient[];
        byExpired: KpiRecipient[];
        bySlowest: KpiRecipient[];
    };
    queue: {
        total: number;
        failed: number;
    };
    activations: number;
}
export interface KpiRecipient {
    idUsuario: number;
    name: string;
    unit: string;
    delivered: number;
    expiredNow: number;
    pickupMinutesSum: number;
    pickupCount: number;
}
export interface ModulockerKpi {
    idMcm: number;
    modulockerId: string;
    condoId: string;
    mlSN: string;
    description: string;
    condoDescription: string;
    computedAt: string;
    online: boolean;
    lastKeepAlive: string | null;
    activeUsers: number;
    users: {
        withApp: number;
        withoutApp: number;
        appVersions: Record<string, number>;
        systems: Record<string, number>;
    };
    days: string[];
    delivered: number[];
    pickedUp: number[];
    hours: string[];
    deliveredByHour: number[];
    pickedUpByHour: number[];
    openDeposited: Record<string, number>;
    openNotDeposited: Record<string, number>;
    backlog: {
        overdue: number;
        byAge: number[];
    };
    boxesBySize: Record<string, number>;
    occupancy: {
        at: string | null;
        byStatus: Record<string, number>;
        bySize: Record<string, Record<string, number>>;
    } | null;
    periods: Record<KpiPeriod, KpiPeriodData>;
}
export interface CondoAdminKpiFilter {
    condoId?: string;
    modulockerId?: string;
}
export declare class CondoAdminKpiService {
    private readonly dataSource;
    private readonly redis;
    private readonly statusCached;
    private readonly logger;
    static readonly INDEX_KEY = "ews027:condo-admin:kpi:index";
    static readonly MCM_KEY = "ews027:condo-admin:kpi:mcm:";
    static readonly DAYS = 30;
    private static readonly BRT_OFFSET_HOURS;
    private static readonly OFFLINE_AFTER_MINUTES;
    static readonly OCCUPIED_BOX_STATUSES: number[];
    private static readonly STATUS_BATCH;
    private static readonly TOP_RECIPIENTS;
    private static readonly CHUNK_SIZE;
    private static readonly CHUNK_DELAY_MS;
    private static readonly PICKED_STATES;
    private static readonly IN_BOX_STATES;
    constructor(dataSource: DataSource, redis: Redis, statusCached: BusLegacyStatusCachedService);
    compute(): Promise<number>;
    select(filter: CondoAdminKpiFilter, scopedCondoIds?: string[]): Promise<ModulockerKpi[]>;
    read(filter: CondoAdminKpiFilter, scopedCondoIds?: string[], period?: KpiPeriod): Promise<{
        computedAt: string;
        modulockers: {
            total: number;
            online: number;
            offline: number;
        };
        condos: number;
        activeUsers: number;
        deliveries: {
            today: number;
            last7Days: number;
            last30Days: number;
            inPeriod: number;
        };
        pickups: {
            today: number;
            last7Days: number;
            last30Days: number;
            inPeriod: number;
            averageMinutes: number;
        };
        series: {
            day: string;
            deliveries: number;
            pickups: number;
        }[];
        awaitingPickup: {
            total: number;
            expired: number;
            byState: Record<string, number>;
        };
        notDeposited: {
            total: number;
            byState: Record<string, number>;
        };
        canceledLast30Days: number;
        canceledInPeriod: number;
        boxes: {
            total: number;
            bySize: Record<string, number>;
        };
        occupancy: {
            modulockersWithReading: number;
            oldestReadingAt: string;
            newestReadingAt: string;
            boxesRead: number;
            occupied: number;
            rate: number;
            byStatus: Record<string, number>;
            bySize: Record<string, Record<string, number>>;
        };
        perModulocker: {
            modulockerId: string;
            condoId: string;
            mlSN: string;
            description: string;
            condoDescription: string;
            online: boolean;
            lastKeepAlive: string;
            awaitingPickup: number;
            occupancyAt: string;
        }[];
        period: "24h" | "7d" | "15d" | "30d";
    }>;
    summary(kpis: ModulockerKpi[], period: KpiPeriod): {
        computedAt: string;
        modulockers: {
            total: number;
            online: number;
            offline: number;
        };
        condos: number;
        activeUsers: number;
        deliveries: {
            today: number;
            last7Days: number;
            last30Days: number;
            inPeriod: number;
        };
        pickups: {
            today: number;
            last7Days: number;
            last30Days: number;
            inPeriod: number;
            averageMinutes: number;
        };
        series: {
            day: string;
            deliveries: number;
            pickups: number;
        }[];
        awaitingPickup: {
            total: number;
            expired: number;
            byState: Record<string, number>;
        };
        notDeposited: {
            total: number;
            byState: Record<string, number>;
        };
        canceledLast30Days: number;
        canceledInPeriod: number;
        boxes: {
            total: number;
            bySize: Record<string, number>;
        };
        occupancy: {
            modulockersWithReading: number;
            oldestReadingAt: string;
            newestReadingAt: string;
            boxesRead: number;
            occupied: number;
            rate: number;
            byStatus: Record<string, number>;
            bySize: Record<string, Record<string, number>>;
        };
        perModulocker: {
            modulockerId: string;
            condoId: string;
            mlSN: string;
            description: string;
            condoDescription: string;
            online: boolean;
            lastKeepAlive: string;
            awaitingPickup: number;
            occupancyAt: string;
        }[];
    };
    deliveries(kpis: ModulockerKpi[], period: KpiPeriod): {
        period: "24h" | "7d" | "15d" | "30d";
        computedAt: string;
        delivered: number;
        closed: number;
        picked: {
            total: number;
            rate: number;
        };
        collected: {
            total: number;
            rate: number;
        };
        canceled: {
            total: number;
            rate: number;
            byOrigin: {
                state: number;
                label: string;
                total: number;
            }[];
        };
        expiredNow: {
            total: number;
            rate: number;
        };
        doorOpenNow: {
            total: number;
            rate: number;
        };
        previousPeriod: {
            delivered: number;
            picked: number;
            collected: number;
            canceled: number;
        };
        change: {
            delivered: number;
            picked: number;
            collected: number;
            canceled: number;
        };
    };
    series(kpis: ModulockerKpi[], period: KpiPeriod): {
        period: "24h";
        computedAt: string;
        granularity: string;
        points: {
            at: string;
            deliveries: number;
            pickups: number;
        }[];
    } | {
        period: "7d" | "15d" | "30d";
        computedAt: string;
        granularity: string;
        points: {
            at: string;
            deliveries: number;
            pickups: number;
        }[];
    };
    pickupTime(kpis: ModulockerKpi[], period: KpiPeriod): {
        period: "24h" | "7d" | "15d" | "30d";
        computedAt: string;
        count: number;
        averageMinutes: number;
        medianMinutesUpTo: number;
        p90MinutesUpTo: number;
        bins: {
            fromMinutes: number;
            toMinutes: 15 | 60 | 1440 | 30 | 120 | 240 | 480 | 720 | 2880 | 4320 | 7200 | 10080;
            total: number;
        }[];
    };
    heatmap(kpis: ModulockerKpi[], period: KpiPeriod): {
        period: "24h" | "7d" | "15d" | "30d";
        computedAt: string;
        cells: {
            weekday: string;
            hour: number;
            deliveries: number;
            pickups: number;
        }[];
    };
    backlog(kpis: ModulockerKpi[]): {
        computedAt: string;
        total: number;
        overdue: number;
        byStatus: {
            code: string;
            label: "Aguardando retirada" | "Retirada" | "Vencida" | "Cancelada" | "Coletada" | "Porta aberta na entrega";
            total: number;
        }[];
        byState: Record<string, number>;
        byAge: {
            fromHours: number;
            toHours: 24 | 720 | 72 | 168 | 360;
            total: number;
        }[];
        perModulocker: {
            modulockerId: string;
            mlSN: string;
            description: string;
            total: number;
            overdue: number;
        }[];
    };
    boxes(kpis: ModulockerKpi[], period: KpiPeriod): {
        period: "24h" | "7d" | "15d" | "30d";
        computedAt: string;
        total: number;
        bySize: {
            size: string;
            boxes: number;
            delivered: number;
            turnover: number;
        }[];
        used: number;
        unused: number;
        turnover: number;
        occupancy: {
            modulockersWithReading: number;
            oldestReadingAt: string;
            newestReadingAt: string;
            boxesRead: number;
            occupied: number;
            rate: number;
            byStatus: Record<string, number>;
            bySize: Record<string, Record<string, number>>;
        };
    };
    carriers(kpis: ModulockerKpi[], period: KpiPeriod): {
        period: "24h" | "7d" | "15d" | "30d";
        computedAt: string;
        byCarrier: {
            carrier: number;
            deliveryMode: {
                code: number;
                label: string;
            };
            delivered: number;
            picked: number;
            averagePickupMinutes: number;
        }[];
        byDeliveryMode: {
            code: number;
            label: string;
            delivered: number;
            picked: number;
            averagePickupMinutes: number;
        }[];
    };
    units(kpis: ModulockerKpi[], period: KpiPeriod): {
        period: "24h" | "7d" | "15d" | "30d";
        computedAt: string;
        recipients: number;
        byVolume: {
            name: string;
            unit: string;
            delivered: number;
            expiredNow: number;
            averagePickupMinutes: number;
        }[];
        byExpired: {
            name: string;
            unit: string;
            delivered: number;
            expiredNow: number;
            averagePickupMinutes: number;
        }[];
        bySlowest: {
            name: string;
            unit: string;
            delivered: number;
            expiredNow: number;
            averagePickupMinutes: number;
        }[];
    };
    users(kpis: ModulockerKpi[], period: KpiPeriod): {
        period: "24h" | "7d" | "15d" | "30d";
        computedAt: string;
        withApp: number;
        withoutApp: number;
        activations: number;
        appVersions: Record<string, number>;
        systems: Record<string, number>;
    };
    equipment(kpis: ModulockerKpi[], period: KpiPeriod): {
        period: "24h" | "7d" | "15d" | "30d";
        computedAt: string;
        modulockers: {
            total: number;
            online: number;
            offline: number;
        };
        queue: {
            total: number;
            failed: number;
            failureRate: number;
        };
        perModulocker: {
            modulockerId: string;
            condoId: string;
            mlSN: string;
            description: string;
            condoDescription: string;
            online: boolean;
            lastKeepAlive: string;
            queue: {
                total: number;
                failed: number;
            };
        }[];
    };
    private periodRows;
    private queueFloor;
    private periodsOf;
    private windowsUntil;
    private binOf;
    private dayOf;
    private percentile;
    private labelCancel;
    private computedAt;
    private occupancy;
    private readStatusCache;
    private daysUntil;
    private hoursUntil;
    private daily;
    private slots;
    private bins;
    private cells;
    private byState;
    private countBy;
    private count;
    private byMcm;
    private byMcmPeriod;
    private static chunksOf;
    private static yieldEventLoop;
    private merge;
}
