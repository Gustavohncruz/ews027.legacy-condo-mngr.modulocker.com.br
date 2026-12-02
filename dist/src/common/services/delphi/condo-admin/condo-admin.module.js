"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CondoAdminServiceModule = void 0;
const common_1 = require("@nestjs/common");
const app_bff_module_1 = require("../app-bff/app-bff.module");
const condo_admin_user_query_service_1 = require("./condo-admin-user-query.service");
const condo_admin_user_command_service_1 = require("./condo-admin-user-command.service");
const modulocker_dispatch_status_service_1 = require("./modulocker-dispatch-status.service");
const condo_admin_modulocker_users_send_service_1 = require("./condo-admin-modulocker-users-send.service");
const condo_admin_business_model_service_1 = require("./condo-admin-business-model.service");
const condo_admin_condo_service_1 = require("./condo-admin-condo.service");
const condo_admin_user_access_service_1 = require("./condo-admin-user-access.service");
const condo_admin_legacy_user_service_1 = require("./condo-admin-legacy-user.service");
const modulocker_sync_watch_service_1 = require("./sync-watch/modulocker-sync-watch.service");
const modulocker_sync_watch_provider_1 = require("./sync-watch/modulocker-sync-watch.provider");
const message_bus_module_1 = require("../../../../components/ec016.message.bus.modulocker.com.br/message-bus.module");
const user_module_1 = require("../user/user.module");
const axios_1 = require("@nestjs/axios");
let CondoAdminServiceModule = class CondoAdminServiceModule {
};
exports.CondoAdminServiceModule = CondoAdminServiceModule;
exports.CondoAdminServiceModule = CondoAdminServiceModule = __decorate([
    (0, common_1.Module)({
        imports: [axios_1.HttpModule, app_bff_module_1.AppBffServiceModule, message_bus_module_1.MessageBusModule, user_module_1.UserServiceModule],
        providers: [
            modulocker_dispatch_status_service_1.ModulockerDispatchStatusService,
            condo_admin_user_query_service_1.CondoAdminUserQueryService,
            condo_admin_user_command_service_1.CondoAdminUserCommandService,
            condo_admin_modulocker_users_send_service_1.CondoAdminModulockerUsersSendService,
            condo_admin_business_model_service_1.CondoAdminBusinessModelService,
            condo_admin_condo_service_1.CondoAdminCondoService,
            condo_admin_user_access_service_1.CondoAdminUserAccessService,
            condo_admin_legacy_user_service_1.CondoAdminLegacyUserService,
            modulocker_sync_watch_service_1.ModulockerSyncWatchService,
            modulocker_sync_watch_provider_1.ModulockerSyncWatchProvider,
        ],
        exports: [
            modulocker_dispatch_status_service_1.ModulockerDispatchStatusService,
            condo_admin_user_query_service_1.CondoAdminUserQueryService,
            condo_admin_user_command_service_1.CondoAdminUserCommandService,
            condo_admin_modulocker_users_send_service_1.CondoAdminModulockerUsersSendService,
            condo_admin_business_model_service_1.CondoAdminBusinessModelService,
            condo_admin_condo_service_1.CondoAdminCondoService,
            condo_admin_user_access_service_1.CondoAdminUserAccessService,
            condo_admin_legacy_user_service_1.CondoAdminLegacyUserService,
            modulocker_sync_watch_service_1.ModulockerSyncWatchService,
        ],
    })
], CondoAdminServiceModule);
//# sourceMappingURL=condo-admin.module.js.map