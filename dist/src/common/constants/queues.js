"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rpcQueueSetting = exports.QueueNames = void 0;
class QueueNames {
}
exports.QueueNames = QueueNames;
QueueNames.legacyModulockerExchange = 'legacy.modulocker.exchange';
QueueNames.legacyModulockerRoutingKey = 'legacy.modulocker.routing_key';
QueueNames.legacyModulockerQueue = 'legacy.modulocker.queue';
QueueNames.listLegacyModulockerRoutingKey = 'legacy.modulocker.list.rk';
QueueNames.listLegacyModulockerQueue = 'legacy.modulocker.list.queue';
QueueNames.onRabbitCountRk = 'on.rabbit.count.rk';
QueueNames.onRabbitCountQueue = 'on.rabbit.count.queue';
QueueNames.legacyModulockerRoutingKeyAll = 'legacy.modulocker.routing_key.all';
QueueNames.legacyModulockerQueueAll = 'legacy.modulocker.queue.all';
QueueNames.legacyModulockerGetSettingExchange = 'legacy.modulocker.settings';
QueueNames.legacyModulockerGetSettingRoutingKey = 'legacy.modulocker.settings';
QueueNames.legacyModulockerSetSettingQueue = 'legacy.modulocker.settings';
QueueNames.legacy_integrator_user_sync_exchange = 'legacy.integrator.user.sync';
QueueNames.legacy_integrator_user_sync_routing_key = 'legacy.integrator.user.sync';
QueueNames.legacy_integrator_user_sync_queue = 'legacy.integrator.user.sync';
exports.rpcQueueSetting = {
    durable: false,
    autoDelete: true
};
//# sourceMappingURL=queues.js.map