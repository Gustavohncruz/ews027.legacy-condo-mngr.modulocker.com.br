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
var ModulockerSyncNotifyInterceptor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ModulockerSyncNotifyInterceptor = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const rxjs_1 = require("rxjs");
const ec022_audit_log_modulocker_com_br_1 = require("../../components/ec022.audit-log.modulocker.com.br");
const account_types_enum_1 = require("../../components/ec010.types.modulocker.com.br/account/account-types.enum");
const modulocker_dispatch_tracker_1 = require("../services/delphi/condo-admin/modulocker-dispatch-tracker");
const modulocker_sync_watch_service_1 = require("../services/delphi/condo-admin/sync-watch/modulocker-sync-watch.service");
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
let ModulockerSyncNotifyInterceptor = ModulockerSyncNotifyInterceptor_1 = class ModulockerSyncNotifyInterceptor {
    constructor(reflector, watches) {
        this.reflector = reflector;
        this.watches = watches;
        this.logger = new common_1.Logger(ModulockerSyncNotifyInterceptor_1.name);
    }
    intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        if (request?.method === 'GET')
            return next.handle();
        const dispatches = [];
        return new rxjs_1.Observable((subscriber) => modulocker_dispatch_tracker_1.ModulockerDispatchTracker.run(dispatches, () => next.handle().subscribe(subscriber))).pipe((0, rxjs_1.mergeMap)(async (response) => {
            await this.watch(context, request, response, dispatches);
            return response;
        }));
    }
    async watch(context, request, response, dispatches) {
        const user = request?.user;
        if (!dispatches.length || !UUID.test(user?.id ?? ''))
            return;
        try {
            await this.watches.start({
                requesterUserId: user.id.toLowerCase(),
                scopeCondoIds: user.accountType === account_types_enum_1.AccountTypes.condomanager
                    ? (user.condoIds ?? []).map((id) => String(id).toLowerCase())
                    : undefined,
                label: this.labelOf(context, request, response),
                dispatches,
            });
        }
        catch (error) {
            this.logger.error(`Operação gravada, mas o acompanhamento até o modulocker não começou -> ${error instanceof Error ? error.stack ?? error.message : error}`);
        }
    }
    labelOf(context, request, response) {
        const audit = this.reflector.get(ec022_audit_log_modulocker_com_br_1.AUDIT_HTTP_META, context.getHandler());
        const description = typeof audit?.description === 'function'
            ? audit.description(request, response)
            : audit?.description;
        return description || `${request?.method} ${request?.route?.path ?? request?.url}`;
    }
};
exports.ModulockerSyncNotifyInterceptor = ModulockerSyncNotifyInterceptor;
exports.ModulockerSyncNotifyInterceptor = ModulockerSyncNotifyInterceptor = ModulockerSyncNotifyInterceptor_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector,
        modulocker_sync_watch_service_1.ModulockerSyncWatchService])
], ModulockerSyncNotifyInterceptor);
//# sourceMappingURL=modulocker-sync-notify.interceptor.js.map