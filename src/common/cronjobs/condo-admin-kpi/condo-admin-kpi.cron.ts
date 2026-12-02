import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { RedisLockService } from "src/common/providers/redis-lock/redis-lock.service";
import { CondoAdminKpiService } from "src/common/services/delphi/condo-admin/condo-admin-kpi.service";

/**
 * Recalcula os KPIs da gestão do condomínio a cada cinco minutos.
 *
 * Com mais de uma réplica, só a que pegar a trava calcula: as outras
 * gravariam o mesmo resultado, e dobrariam a carga no banco do Delphi.
 */
@Injectable()
export class CondoAdminKpiCron {

    private readonly logger = new Logger(CondoAdminKpiCron.name);

    private static readonly LOCK = 'ews027:condo-admin:kpi:lock';

    private running = false;

    constructor(
        private readonly kpis: CondoAdminKpiService,
        private readonly lock: RedisLockService,
    ) { }

    @Cron(CronExpression.EVERY_5_MINUTES)
    async compute(): Promise<void> {

        if (this.running) return;

        this.running = true;

        try {

            await this.computeLocked();

        } finally {

            this.running = false;
        }
    }

    private async computeLocked(): Promise<void> {

        if (!(await this.lock.acquireLock(CondoAdminKpiCron.LOCK))) return;

        try {

            const total = await this.kpis.compute();
            this.logger.log(`KPIs da gestão do condomínio recalculados para ${total} modulocker(s)`);

        } catch (error) {

            this.logger.error(`Falha ao recalcular os KPIs da gestão do condomínio -> ${error instanceof Error ? error.message : error}`);

        } finally {

            await this.lock.releaseLock(CondoAdminKpiCron.LOCK);
        }
    }
}
