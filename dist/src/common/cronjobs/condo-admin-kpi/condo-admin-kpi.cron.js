"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var CondoAdminKpiCron_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CondoAdminKpiCron = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const redis_lock_service_1 = require("../../providers/redis-lock/redis-lock.service");
const condo_admin_kpi_service_1 = require("../../services/delphi/condo-admin/condo-admin-kpi.service");
let CondoAdminKpiCron = CondoAdminKpiCron_1 = class CondoAdminKpiCron {
    constructor(kpis, lock) {
        this.kpis = kpis;
        this.lock = lock;
        this.logger = new common_1.Logger(CondoAdminKpiCron_1.name);
        this.running = false;
    }
    async compute() {
        if (this.running)
            return;
        this.running = true;
        try {
            await this.computeLocked();
        }
        finally {
            this.running = false;
        }
    }
    async computeLocked() {
        if (!(await this.lock.acquireLock(CondoAdminKpiCron_1.LOCK)))
            return;
        try {
            const total = await this.kpis.compute();
            this.logger.log(`KPIs da gestão do condomínio recalculados para ${total} modulocker(s)`);
        }
        catch (error) {
            this.logger.error(`Falha ao recalcular os KPIs da gestão do condomínio -> ${error instanceof Error ? error.message : error}`);
        }
        finally {
            await this.lock.releaseLock(CondoAdminKpiCron_1.LOCK);
        }
    }
};
exports.CondoAdminKpiCron = CondoAdminKpiCron;
CondoAdminKpiCron.LOCK = 'ews027:condo-admin:kpi:lock';
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_5_MINUTES),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CondoAdminKpiCron.prototype, "compute", null);
exports.CondoAdminKpiCron = CondoAdminKpiCron = CondoAdminKpiCron_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [condo_admin_kpi_service_1.CondoAdminKpiService,
        redis_lock_service_1.RedisLockService])
], CondoAdminKpiCron);
//# sourceMappingURL=condo-admin-kpi.cron.js.map