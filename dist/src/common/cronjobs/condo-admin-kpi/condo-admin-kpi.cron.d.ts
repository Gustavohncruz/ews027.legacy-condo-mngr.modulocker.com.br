import { RedisLockService } from "src/common/providers/redis-lock/redis-lock.service";
import { CondoAdminKpiService } from "src/common/services/delphi/condo-admin/condo-admin-kpi.service";
export declare class CondoAdminKpiCron {
    private readonly kpis;
    private readonly lock;
    private readonly logger;
    private static readonly LOCK;
    private running;
    constructor(kpis: CondoAdminKpiService, lock: RedisLockService);
    compute(): Promise<void>;
    private computeLocked;
}
