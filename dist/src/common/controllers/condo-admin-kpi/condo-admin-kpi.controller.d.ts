import { IAuthUser } from "src/components/ec011.services-auth.modulocker.com.br/interfaces/IAuthUser.interface";
import { CondoAdminKpiService } from "src/common/services/delphi/condo-admin/condo-admin-kpi.service";
export declare class CondoAdminKpiController {
    private readonly kpis;
    constructor(kpis: CondoAdminKpiService);
    private scopeOf;
    handleKpis(user: IAuthUser, condoId?: string, modulockerId?: string, period?: string): Promise<{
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
    handleDeliveries(user: IAuthUser, query: KpiQuery): Promise<{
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
    }>;
    handleSeries(user: IAuthUser, query: KpiQuery): Promise<{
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
    }>;
    handlePickupTime(user: IAuthUser, query: KpiQuery): Promise<{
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
    }>;
    handleHeatmap(user: IAuthUser, query: KpiQuery): Promise<{
        period: "24h" | "7d" | "15d" | "30d";
        computedAt: string;
        cells: {
            weekday: string;
            hour: number;
            deliveries: number;
            pickups: number;
        }[];
    }>;
    handleBacklog(user: IAuthUser, query: KpiQuery): Promise<{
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
    }>;
    handleBoxes(user: IAuthUser, query: KpiQuery): Promise<{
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
    }>;
    handleCarriers(user: IAuthUser, query: KpiQuery): Promise<{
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
    }>;
    handleUnits(user: IAuthUser, query: KpiQuery): Promise<{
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
    }>;
    handleUsers(user: IAuthUser, query: KpiQuery): Promise<{
        period: "24h" | "7d" | "15d" | "30d";
        computedAt: string;
        withApp: number;
        withoutApp: number;
        activations: number;
        appVersions: Record<string, number>;
        systems: Record<string, number>;
    }>;
    handleEquipment(user: IAuthUser, query: KpiQuery): Promise<{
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
    }>;
    private view;
    private periodOf;
    private guard;
}
interface KpiQuery {
    condoId?: string;
    modulockerId?: string;
    period?: string;
}
export {};
