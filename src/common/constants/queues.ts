import { QueueOptions } from "@golevelup/nestjs-rabbitmq/lib/rabbitmq.interfaces";

export class QueueNames {
    static legacyModulockerExchange: string = 'legacy.modulocker.exchange';
    static legacyModulockerRoutingKey: string = 'legacy.modulocker.routing_key';
    static legacyModulockerQueue: string = 'legacy.modulocker.queue';

    static listLegacyModulockerRoutingKey: string = 'legacy.modulocker.list.rk';
    static listLegacyModulockerQueue: string = 'legacy.modulocker.list.queue';

    static onRabbitCountRk: string = 'on.rabbit.count.rk';
    static onRabbitCountQueue: string = 'on.rabbit.count.queue';

    static legacyModulockerRoutingKeyAll: string = 'legacy.modulocker.routing_key.all';
    static legacyModulockerQueueAll: string = 'legacy.modulocker.queue.all';

    static legacyModulockerGetSettingExchange: string = 'legacy.modulocker.settings';
    static legacyModulockerGetSettingRoutingKey: string = 'legacy.modulocker.settings';
    static legacyModulockerSetSettingQueue: string = 'legacy.modulocker.settings';

    // Sincronismo dos usuários
    static legacy_integrator_user_sync_exchange = 'legacy.integrator.user.sync';
    static legacy_integrator_user_sync_routing_key = 'legacy.integrator.user.sync';
    static legacy_integrator_user_sync_queue = 'legacy.integrator.user.sync';
}

export const rpcQueueSetting: QueueOptions = {
    durable: false,
    autoDelete: true
}
