import { QueueOptions } from "@golevelup/nestjs-rabbitmq/lib/rabbitmq.interfaces";
export declare class QueueNames {
    static legacyModulockerExchange: string;
    static legacyModulockerRoutingKey: string;
    static legacyModulockerQueue: string;
    static listLegacyModulockerRoutingKey: string;
    static listLegacyModulockerQueue: string;
    static onRabbitCountRk: string;
    static onRabbitCountQueue: string;
    static legacyModulockerRoutingKeyAll: string;
    static legacyModulockerQueueAll: string;
    static legacyModulockerGetSettingExchange: string;
    static legacyModulockerGetSettingRoutingKey: string;
    static legacyModulockerSetSettingQueue: string;
    static legacy_integrator_user_sync_exchange: string;
    static legacy_integrator_user_sync_routing_key: string;
    static legacy_integrator_user_sync_queue: string;
}
export declare const rpcQueueSetting: QueueOptions;
