"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CronJobsModule = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const condo_admin_kpi_cron_1 = require("./condo-admin-kpi/condo-admin-kpi.cron");
const condo_admin_kpi_module_1 = require("../services/delphi/condo-admin/condo-admin-kpi.module");
const redis_lock_module_1 = require("../providers/redis-lock/redis-lock.module");
let CronJobsModule = class CronJobsModule {
};
exports.CronJobsModule = CronJobsModule;
exports.CronJobsModule = CronJobsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            schedule_1.ScheduleModule.forRoot({}),
            condo_admin_kpi_module_1.CondoAdminKpiServiceModule,
            redis_lock_module_1.RedisLockModule,
        ],
        providers: [
            condo_admin_kpi_cron_1.CondoAdminKpiCron,
        ]
    })
], CronJobsModule);
//# sourceMappingURL=conjobs.module.js.map