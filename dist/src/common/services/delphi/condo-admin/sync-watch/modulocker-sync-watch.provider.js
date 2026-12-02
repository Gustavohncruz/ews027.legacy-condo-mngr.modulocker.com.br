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
var ModulockerSyncWatchProvider_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ModulockerSyncWatchProvider = void 0;
const common_1 = require("@nestjs/common");
const syncable_provider_decorator_1 = require("../../../../../components/ec020.syncable.modulocker.com.br/decorator/syncable-provider.decorator");
const syncable_1 = require("../../../../../components/ec020.syncable.modulocker.com.br/syncable");
const platform_notification_service_1 = require("../../../../../components/ec016.message.bus.modulocker.com.br/ews003/platform-notification/platform-notification.service");
const message_bus_response_interface_1 = require("../../../../../components/ec016.message.bus.modulocker.com.br/message-bus-response.interface");
const modulocker_sync_watch_service_1 = require("./modulocker-sync-watch.service");
const modulocker_sync_watch_notification_1 = require("./modulocker-sync-watch.notification");
let ModulockerSyncWatchProvider = ModulockerSyncWatchProvider_1 = class ModulockerSyncWatchProvider {
    constructor(watches, notifications) {
        this.watches = watches;
        this.notifications = notifications;
        this.logger = new common_1.Logger(ModulockerSyncWatchProvider_1.name);
    }
    async execute(entity) {
        const watch = await this.watches.load(entity.entityId);
        if (!watch || watch.outcome)
            return { success: true };
        const modulockers = await this.watches.evaluate(watch);
        if (!modulockers.length) {
            await this.watches.finish(watch.id, 'empty', modulockers);
            return { success: true };
        }
        if (!(0, modulocker_sync_watch_notification_1.isSettled)(modulockers))
            return {
                success: false,
                nextTouchMinutes: entity.attempts <= ModulockerSyncWatchProvider_1.FAST_ATTEMPTS ? 1 : 2,
                errorMessage: `aguardando o modulocker: ${modulockers.map((mcm) => `${mcm.name} ${mcm.state}`).join(', ')}`,
            };
        return this.conclude(watch, modulockers, false);
    }
    async onExhausted(entity) {
        const watch = await this.watches.load(entity.entityId);
        if (!watch || watch.outcome)
            return;
        await this.conclude(watch, await this.watches.evaluate(watch), true);
    }
    async conclude(watch, modulockers, timedOut) {
        const outcome = (0, modulocker_sync_watch_notification_1.outcomeOf)(modulockers, timedOut);
        const response = await this.notifications.request((0, modulocker_sync_watch_notification_1.buildNotification)(watch, modulockers, outcome));
        if (![message_bus_response_interface_1.MessageBusResponseCode.Ok, message_bus_response_interface_1.MessageBusResponseCode.Created].includes(response.code)) {
            this.logger.warn(`Aviso do acompanhamento ${watch.id} não aceito pelo ews003: ${response.message}`);
            return { success: false, nextTouchMinutes: 1, errorMessage: `ews003: ${response.message}` };
        }
        await this.watches.finish(watch.id, outcome, modulockers);
        return { success: true };
    }
};
exports.ModulockerSyncWatchProvider = ModulockerSyncWatchProvider;
ModulockerSyncWatchProvider.FAST_ATTEMPTS = 3;
exports.ModulockerSyncWatchProvider = ModulockerSyncWatchProvider = ModulockerSyncWatchProvider_1 = __decorate([
    (0, common_1.Injectable)(),
    (0, syncable_provider_decorator_1.SyncableProvider)({ name: modulocker_sync_watch_service_1.MODULOCKER_SYNC_WATCH_SERVICE, nextTouchMinutes: 1, attempts: syncable_1.SYNCABLE_MAX_ATTEMPTS }),
    __metadata("design:paramtypes", [modulocker_sync_watch_service_1.ModulockerSyncWatchService,
        platform_notification_service_1.BusPlatformNotificationService])
], ModulockerSyncWatchProvider);
//# sourceMappingURL=modulocker-sync-watch.provider.js.map