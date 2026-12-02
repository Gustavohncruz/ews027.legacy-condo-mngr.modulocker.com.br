"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MainModule = void 0;
const common_1 = require("@nestjs/common");
const use_case_module_1 = require("./common/controllers/use-case.module");
const providers_module_1 = require("./common/providers/providers.module");
const config_1 = require("@nestjs/config");
const conjobs_module_1 = require("./common/cronjobs/conjobs.module");
const listeners_module_1 = require("./common/listeners/listeners.module");
const health_module_1 = require("./Health/health.module");
const mb_controller_module_1 = require("./common/mb-controllers/mb-controller.module");
const message_bus_module_1 = require("./components/ec016.message.bus.modulocker.com.br/message-bus.module");
const ec020_syncable_modulocker_com_br_1 = require("./components/ec020.syncable.modulocker.com.br");
const sync_user_module_1 = require("./common/synch-services/Delphi/sync-user.module");
const services_auth_module_1 = require("./components/ec011.services-auth.modulocker.com.br/services-auth.module");
const ec022_audit_log_modulocker_com_br_1 = require("./components/ec022.audit-log.modulocker.com.br");
const audit_session_extractor_1 = require("./common/providers/audit/audit-session.extractor");
const database_con_names_1 = require("./common/constants/database-con-names");
const bus_integrator_module_1 = require("./common/mb-controllers/integrator/bus-integrator.module");
let MainModule = class MainModule {
};
exports.MainModule = MainModule;
exports.MainModule = MainModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env'
            }),
            providers_module_1.ProvidersModule,
            services_auth_module_1.ServicesAuthModule,
            ec022_audit_log_modulocker_com_br_1.AuditLogProducerModule.forRoot({
                serviceName: 'ews027',
                entities: [],
                extractSession: audit_session_extractor_1.extractAuditSession,
                dataSourceName: database_con_names_1.DatabaseConnection.Legacy,
            }),
            health_module_1.HealthModule,
            use_case_module_1.UseCaseModule,
            conjobs_module_1.CronJobsModule,
            listeners_module_1.ListenerModule,
            message_bus_module_1.MessageBusModule,
            mb_controller_module_1.MessageBusCtrlModule,
            ec020_syncable_modulocker_com_br_1.SyncableServiceModule,
            sync_user_module_1.SyncableUserModule,
            bus_integrator_module_1.BusIntegratorModule
        ],
    })
], MainModule);
//# sourceMappingURL=main.module.js.map