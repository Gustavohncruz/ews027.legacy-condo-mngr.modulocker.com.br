"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessageBusModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const microservices_1 = require("@nestjs/microservices");
const mlcondo_legacy_status_service_1 = require("./modulocker/mlcondo-legacy-status/mlcondo-legacy-status.service");
const mlcondo_legacy_devices_service_1 = require("./modulocker/mlcondo-legacy-devices/mlcondo-legacy-devices.service");
const legacy_update_apk_service_1 = require("./ews005/legacy-update-apk/legacy-update-apk.service");
const legacy_purge_box_service_1 = require("./ews005/legacy-purge-box/legacy-purge-box.service");
const legacy_status_cached_service_1 = require("./ews005/legacy-status-cached/legacy-status-cached.service");
const legacy_door_resolve_service_1 = require("./ews005/legacy-door-resolve/legacy-door-resolve.service");
const legacy_installation_service_1 = require("./ews005/legacy-installation/legacy-installation.service");
const message_bus_services_1 = require("./message-bus-services");
const wpp_message_service_1 = require("./wpp-message/wpp-message.service");
const enroll_resident_service_1 = require("./ews003/enroll-resident/enroll-resident.service");
const enroll_session_link_service_1 = require("./ews003/enroll-session-link/enroll-session-link.service");
const resident_terms_accept_service_1 = require("./ews003/resident-terms-accept/resident-terms-accept.service");
const panel_door_open_token_service_1 = require("./ews003/panel-door-open-token/panel-door-open-token.service");
const terminal_door_open_token_service_1 = require("./ews003/terminal-door-open-token/terminal-door-open-token.service");
const ss_user_service_1 = require("./self-storage/ss-user/ss-user.service");
const transaction_service_1 = require("./self-storage/transaction/transaction.service");
const checkout_service_1 = require("./payment/checkout/checkout.service");
const atrio_payment_result_service_1 = require("./modulocker/atrio-payment-result/atrio-payment-result.service");
const atrio_actions_service_1 = require("./modulocker/atrio/atrio-actions.service");
const owner_payment_settings_service_1 = require("./payment/owner-payment-settings/owner-payment-settings.service");
const ss_manager_service_1 = require("./ss-manager/ss-manager.service");
const ss_operation_service_1 = require("./self-storage/operation/ss-operation.service");
const meta_webwhatsapp_api_service_1 = require("./meta-webwhatsapp-api/meta-webwhatsapp-api.service");
const legacy_condo_service_1 = require("./legacy-condo/legacy-condo.service");
const condo_admin_service_1 = require("./condo-admin/condo-admin.service");
const managers_for_open_operations_service_1 = require("./managers-for-open-operations/managers-for-open-operations.service");
const legacy_draft_settings_service_1 = require("./legacy-draft-settings/legacy-draft-settings.service");
const bus_draft_settings_service_1 = require("./ews005/draft-settings/bus-draft-settings.service");
const vsowner_service_1 = require("./vsowner/vsowner.service");
const vs_wpp_message_service_1 = require("./wpp-message/vs-wpp-message.service");
const fcm_message_service_1 = require("./fcm-message/fcm-message.service");
const fcm_ack_service_1 = require("./fcm-message/fcm-ack.service");
const gateway_checkout_service_1 = require("./payment-gateway/gateway-checkout.service");
const terminal_settings_service_1 = require("./payment-gateway/terminal/terminal-settings.service");
const ss_modulocker_service_1 = require("./modulocker/ss-modulocker/ss-modulocker.service");
const ss_modulocker_service_2 = require("./self-storage/modulocker/ss-modulocker.service");
const device_secret_service_1 = require("./ews007/device-secret/device-secret.service");
const ez_vault_service_1 = require("./ews007/ez-vault/ez-vault.service");
const cheaper_service_1 = require("./ews007/cheaper/cheaper.service");
const bus_ml_group_service_1 = require("./ews008/ml-group/bus-ml-group.service");
const ml_legacy_cache_service_1 = require("./ews026/ml-legacy-cache/ml-legacy-cache.service");
const mqtt_cliente_service_1 = require("./ews033/mqtt-client/mqtt-cliente.service");
const bus_device_settings_service_1 = require("./ews008/device-settings/bus-device-settings.service");
const iot_caller_service_1 = require("./ews033/iot-caller/iot-caller.service");
const events_service_1 = require("./ews008/events/events.service");
const ota_step_service_1 = require("./ews023/ota-step/ota-step.service");
const device_keepalive_service_1 = require("./ews008/device-keepalive/device-keepalive.service");
const condo_service_1 = require("./ews027/condo/condo.service");
const delivery_service_1 = require("./ews006/delivery.service");
const device_outbox_service_1 = require("./ews033/device-outbox/device-outbox.service");
const device_status_service_1 = require("./ews033/device-status/device-status.service");
const device_connectivity_service_1 = require("./ews033/device-connectivity/device-connectivity.service");
const bus_target_version_service_1 = require("./ews023/target-version/bus-target-version.service");
const delivery_cancel_service_1 = require("./ews033/delivery-cancel/delivery-cancel.service");
const delivery_renew_service_1 = require("./ews033/delivery-renew/delivery-renew.service");
const write_active_hash_service_1 = require("./ews033/write-active-hash/write-active-hash.service");
const door_leftopened_resolve_service_1 = require("./ews033/door-leftopened-resolve/door-leftopened-resolve.service");
const notify_ota_service_1 = require("./ews033/notify-ota/notify-ota.service");
const platform_health_service_1 = require("./ews006/platform-health/platform-health.service");
const platform_health_service_2 = require("./ews033/platform-health/platform-health.service");
const delivery_inbox_service_1 = require("./ews033/delivery-inbox/delivery-inbox.service");
const resident_outbox_service_1 = require("./ews033/resident-outbox/resident-outbox.service");
const delivery_create_failures_service_1 = require("./ews006/delivery-create-failures/delivery-create-failures.service");
const platform_health_service_3 = require("./ews003/platform-health/platform-health.service");
const platform_notification_service_1 = require("./ews003/platform-notification/platform-notification.service");
const bus_service_settings_service_1 = require("./service-settings/bus-service-settings.service");
const device_system_log_service_1 = require("./ews033/device-system-log/device-system-log.service");
const firmware_update_notify_service_1 = require("./ews033/firmware-update-notify/firmware-update-notify.service");
const bus_condo_service_1 = require("./ews034/condo/bus-condo.service");
const bus_enroll_ticket_service_1 = require("./ews034/modulocker/bus-enroll-ticket.service");
const bus_app_activation_service_1 = require("./ews034/app-activation/bus-app-activation.service");
const bus_app_login_service_1 = require("./ews034/app-login/bus-app-login.service");
const bus_app_user_service_1 = require("./ews034/app-user/bus-app-user.service");
const bus_app_complement_service_1 = require("./ews034/app-complement/bus-app-complement.service");
const bus_unit_service_1 = require("./ews034/units/bus-unit.service");
const bus_resident_service_1 = require("./ews034/residents/bus-resident.service");
const bus_wpp_chat_session_service_1 = require("./ews034/wpp-chat-session/bus-wpp-chat-session.service");
const bus_modulocker_service_1 = require("./ews034/modulocker/bus-modulocker.service");
const bus_installed_park_service_1 = require("./ews034/modulocker/bus-installed-park.service");
const bus_agent_service_1 = require("./ews034/agent/bus-agent.service");
const bus_app_bff_legacy_service_1 = require("./app-bff/bus-app-bff-legacy.service");
const bus_app_bff_condo_service_1 = require("./app-bff/bus-app-bff-condo.service");
const bus_app_bff_delivery_service_1 = require("./app-bff/bus-app-bff-delivery.service");
const bus_app_bff_device_service_1 = require("./app-bff/bus-app-bff-device.service");
const bus_app_bff_alert_service_1 = require("./app-bff/bus-app-bff-alert.service");
const bus_app_bff_app_version_service_1 = require("./app-bff/bus-app-bff-app-version.service");
const bus_sms_service_1 = require("./app-bff/bus-sms.service");
const bus_app_bff_test_support_service_1 = require("./app-bff/bus-app-bff-test-support.service");
const modulocker_service_1 = require("./ews027/modulocker/modulocker.service");
const complement_default_service_1 = require("./ews027/complement-default/complement-default.service");
const user_service_1 = require("./ews027/user/user.service");
const user_enroll_service_1 = require("./ews027/user/user-enroll.service");
const bus_qrcode_service_1 = require("./ews027/modulocker/bus-qrcode.service");
const bus_app_activation_service_2 = require("./ews027/app-activation/bus-app-activation.service");
const bus_app_login_service_2 = require("./ews027/app-login/bus-app-login.service");
const bus_app_user_service_2 = require("./ews027/app-user/bus-app-user.service");
const bus_app_complement_service_2 = require("./ews027/app-complement/bus-app-complement.service");
const transaction_service_2 = require("./ews027/transaction/transaction.service");
const boxes_available_service_1 = require("./ews008/boxes-available/boxes-available.service");
const device_sim_service_1 = require("./ews008/device-sim/device-sim.service");
const platform_migration_dispatch_service_1 = require("./ews005/platform-migration/platform-migration-dispatch.service");
const broker_credentials_service_1 = require("./ews008/platform-migration/broker-credentials.service");
const legacy_hardware_inventory_service_1 = require("./ews008/platform-migration/legacy-hardware-inventory.service");
const platform_migration_step_service_1 = require("./ews023/platform-migration/platform-migration-step.service");
const platform_migration_provision_result_service_1 = require("./ews023/platform-migration/platform-migration-provision-result.service");
const legacy_delivery_import_service_1 = require("./ews006/legacy-delivery-import/legacy-delivery-import.service");
const bus_legacy_import_service_1 = require("./ews027/legacy-import/bus-legacy-import.service");
const bus_draft_settings_read_service_1 = require("./ews005/legacy-import/bus-draft-settings-read.service");
const bus_device_import_service_1 = require("./ews008/legacy-import/bus-device-import.service");
const bus_local_settings_import_service_1 = require("./ews033/legacy-import/bus-local-settings-import.service");
const bus_delivery_import_service_1 = require("./ews006/legacy-import/bus-delivery-import.service");
const bus_mlsw_events_service_1 = require("./ews008/mlsw-events/bus-mlsw-events.service");
const bus_mlsw_rents_service_1 = require("./ews008/mlsw-rents/bus-mlsw-rents.service");
const bus_mlsw_modules_service_1 = require("./ews008/mlsw-modules/bus-mlsw-modules.service");
const bus_mlsw_keepalive_service_1 = require("./ews008/mlsw-keepalive/bus-mlsw-keepalive.service");
const bus_mlsw_argus_frame_service_1 = require("./ews033/mlsw-argus-frame/bus-mlsw-argus-frame.service");
const mlsw_iot_caller_service_1 = require("./ews033/mlsw-iot-caller/mlsw-iot-caller.service");
const bus_modem_keepalive_service_1 = require("./ews045/modem/bus-modem-keepalive.service");
const bus_modem_telemetry_service_1 = require("./ews045/modem/bus-modem-telemetry.service");
const bus_modem_local_settings_service_1 = require("./ews045/modem/bus-modem-local-settings.service");
const bus_modem_reset_pulse_service_1 = require("./ews045/modem/bus-modem-reset-pulse.service");
const bus_modem_service_1 = require("./ews045/modem/bus-modem.service");
const modem_iot_caller_service_1 = require("./ews033/modem-iot-caller/modem-iot-caller.service");
const bus_integrator_service_1 = require("./ews027/integrator/bus-integrator.service");
const bus_modem_broker_event_service_1 = require("./ews045/modem-broker-event/bus-modem-broker-event.service");
const bus_modem_broker_sessions_service_1 = require("./ews033/modem-broker-sessions/bus-modem-broker-sessions.service");
const bus_backoffice_users_by_profiles_service_1 = require("./ews002/backoffice-users-by-profiles/bus-backoffice-users-by-profiles.service");
let MessageBusModule = class MessageBusModule {
};
exports.MessageBusModule = MessageBusModule;
exports.MessageBusModule = MessageBusModule = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({
        imports: [
            microservices_1.ClientsModule.registerAsync([
                {
                    name: message_bus_services_1.MessageBusClients.busClient,
                    imports: [config_1.ConfigModule],
                    inject: [config_1.ConfigService],
                    useFactory: (configService) => ({
                        transport: microservices_1.Transport.RMQ,
                        options: {
                            urls: [
                                `amqp://${configService.get('RABBIT_USER')}:${configService.get('RABBIT_PASSWORD')}@${configService.get('RABBIT_HOST')}:${configService.get('RABBIT_PORT')}`
                            ],
                            queue: message_bus_services_1.MessageBusClientsQueues.busClientQueue,
                            queueOptions: {
                                durable: true,
                            },
                        },
                    }),
                },
                {
                    name: message_bus_services_1.MessageBusClients.busWppClient,
                    imports: [config_1.ConfigModule],
                    inject: [config_1.ConfigService],
                    useFactory: (configService) => ({
                        transport: microservices_1.Transport.RMQ,
                        options: {
                            urls: [
                                `amqp://${configService.get('RABBIT_USER')}:${configService.get('RABBIT_PASSWORD')}@${configService.get('RABBIT_HOST')}:${configService.get('RABBIT_PORT')}`
                            ],
                            queue: message_bus_services_1.MessageBusClientsQueues.busWppClientQueue,
                            queueOptions: {
                                durable: true,
                            },
                        },
                    }),
                },
                {
                    name: message_bus_services_1.MessageBusClients.busSelfStorageClient,
                    imports: [config_1.ConfigModule],
                    inject: [config_1.ConfigService],
                    useFactory: (configService) => ({
                        transport: microservices_1.Transport.RMQ,
                        options: {
                            urls: [
                                `amqp://${configService.get('RABBIT_USER')}:${configService.get('RABBIT_PASSWORD')}@${configService.get('RABBIT_HOST')}:${configService.get('RABBIT_PORT')}`
                            ],
                            queue: message_bus_services_1.MessageBusClientsQueues.busSelfStorageClientQueue,
                            queueOptions: {
                                durable: true,
                            },
                        },
                    }),
                },
                {
                    name: message_bus_services_1.MessageBusClients.busPaymentClient,
                    imports: [config_1.ConfigModule],
                    inject: [config_1.ConfigService],
                    useFactory: (configService) => ({
                        transport: microservices_1.Transport.RMQ,
                        options: {
                            urls: [
                                `amqp://${configService.get('RABBIT_USER')}:${configService.get('RABBIT_PASSWORD')}@${configService.get('RABBIT_HOST')}:${configService.get('RABBIT_PORT')}`
                            ],
                            queue: message_bus_services_1.MessageBusClientsQueues.busPaymentClientQueue,
                            queueOptions: {
                                durable: true,
                            },
                        },
                    }),
                },
                {
                    name: message_bus_services_1.MessageBusClients.busUserClient,
                    imports: [config_1.ConfigModule],
                    inject: [config_1.ConfigService],
                    useFactory: (configService) => ({
                        transport: microservices_1.Transport.RMQ,
                        options: {
                            urls: [
                                `amqp://${configService.get('RABBIT_USER')}:${configService.get('RABBIT_PASSWORD')}@${configService.get('RABBIT_HOST')}:${configService.get('RABBIT_PORT')}`
                            ],
                            queue: message_bus_services_1.MessageBusClientsQueues.busUserClientQueue,
                            queueOptions: {
                                durable: true,
                            },
                        },
                    }),
                },
                {
                    name: message_bus_services_1.MessageBusClients.busEws007Client,
                    imports: [config_1.ConfigModule],
                    inject: [config_1.ConfigService],
                    useFactory: (configService) => ({
                        transport: microservices_1.Transport.RMQ,
                        options: {
                            urls: [
                                `amqp://${configService.get('RABBIT_USER')}:${configService.get('RABBIT_PASSWORD')}@${configService.get('RABBIT_HOST')}:${configService.get('RABBIT_PORT')}`
                            ],
                            queue: message_bus_services_1.MessageBusClientsQueues.busEws007ClientQueue,
                            queueOptions: {
                                durable: true,
                            },
                        },
                    }),
                },
                {
                    name: message_bus_services_1.MessageBusClients.busEws008Client,
                    imports: [config_1.ConfigModule],
                    inject: [config_1.ConfigService],
                    useFactory: (configService) => ({
                        transport: microservices_1.Transport.RMQ,
                        options: {
                            urls: [
                                `amqp://${configService.get('RABBIT_USER')}:${configService.get('RABBIT_PASSWORD')}@${configService.get('RABBIT_HOST')}:${configService.get('RABBIT_PORT')}`
                            ],
                            queue: message_bus_services_1.MessageBusClientsQueues.busEws008ClientQueue,
                            queueOptions: {
                                durable: true,
                            },
                        },
                    }),
                },
                {
                    name: message_bus_services_1.MessageBusClients.busEws023Client,
                    imports: [config_1.ConfigModule],
                    inject: [config_1.ConfigService],
                    useFactory: (configService) => ({
                        transport: microservices_1.Transport.RMQ,
                        options: {
                            urls: [
                                `amqp://${configService.get('RABBIT_USER')}:${configService.get('RABBIT_PASSWORD')}@${configService.get('RABBIT_HOST')}:${configService.get('RABBIT_PORT')}`
                            ],
                            queue: message_bus_services_1.MessageBusClientsQueues.busEws023ClientQueue,
                            queueOptions: {
                                durable: true,
                            },
                        },
                    }),
                },
                {
                    name: message_bus_services_1.MessageBusClients.busEws026Client,
                    imports: [config_1.ConfigModule],
                    inject: [config_1.ConfigService],
                    useFactory: (configService) => ({
                        transport: microservices_1.Transport.RMQ,
                        options: {
                            urls: [
                                `amqp://${configService.get('RABBIT_USER')}:${configService.get('RABBIT_PASSWORD')}@${configService.get('RABBIT_HOST')}:${configService.get('RABBIT_PORT')}`
                            ],
                            queue: message_bus_services_1.MessageBusClientsQueues.busEws026ClientQueue,
                            queueOptions: {
                                durable: true,
                            },
                        },
                    }),
                },
                {
                    name: message_bus_services_1.MessageBusClients.busEws027Client,
                    imports: [config_1.ConfigModule],
                    inject: [config_1.ConfigService],
                    useFactory: (configService) => ({
                        transport: microservices_1.Transport.RMQ,
                        options: {
                            urls: [
                                `amqp://${configService.get('RABBIT_USER')}:${configService.get('RABBIT_PASSWORD')}@${configService.get('RABBIT_HOST')}:${configService.get('RABBIT_PORT')}`
                            ],
                            queue: message_bus_services_1.MessageBusClientsQueues.busEws027ClientQueue,
                            queueOptions: {
                                durable: true,
                            },
                        },
                    }),
                },
                {
                    name: message_bus_services_1.MessageBusClients.busEws032Client,
                    imports: [config_1.ConfigModule],
                    inject: [config_1.ConfigService],
                    useFactory: (configService) => ({
                        transport: microservices_1.Transport.RMQ,
                        options: {
                            urls: [
                                `amqp://${configService.get('RABBIT_USER')}:${configService.get('RABBIT_PASSWORD')}@${configService.get('RABBIT_HOST')}:${configService.get('RABBIT_PORT')}`
                            ],
                            queue: message_bus_services_1.MessageBusClientsQueues.busEws032ClientQueue,
                            queueOptions: {
                                durable: true,
                            },
                        },
                    }),
                },
                {
                    name: message_bus_services_1.MessageBusClients.busEws033Client,
                    imports: [config_1.ConfigModule],
                    inject: [config_1.ConfigService],
                    useFactory: (configService) => ({
                        transport: microservices_1.Transport.RMQ,
                        options: {
                            urls: [
                                `amqp://${configService.get('RABBIT_USER')}:${configService.get('RABBIT_PASSWORD')}@${configService.get('RABBIT_HOST')}:${configService.get('RABBIT_PORT')}`
                            ],
                            queue: message_bus_services_1.MessageBusClientsQueues.busEws033ClientQueue,
                            queueOptions: {
                                durable: true,
                            },
                        },
                    }),
                },
                {
                    name: message_bus_services_1.MessageBusClients.busEws034Client,
                    imports: [config_1.ConfigModule],
                    inject: [config_1.ConfigService],
                    useFactory: (configService) => ({
                        transport: microservices_1.Transport.RMQ,
                        options: {
                            urls: [
                                `amqp://${configService.get('RABBIT_USER')}:${configService.get('RABBIT_PASSWORD')}@${configService.get('RABBIT_HOST')}:${configService.get('RABBIT_PORT')}`
                            ],
                            queue: message_bus_services_1.MessageBusClientsQueues.busEws034ClientQueue,
                            queueOptions: {
                                durable: true,
                            },
                        },
                    }),
                },
                {
                    name: message_bus_services_1.MessageBusClients.busEws036Client,
                    imports: [config_1.ConfigModule],
                    inject: [config_1.ConfigService],
                    useFactory: (configService) => ({
                        transport: microservices_1.Transport.RMQ,
                        options: {
                            urls: [
                                `amqp://${configService.get('RABBIT_USER')}:${configService.get('RABBIT_PASSWORD')}@${configService.get('RABBIT_HOST')}:${configService.get('RABBIT_PORT')}`
                            ],
                            queue: message_bus_services_1.MessageBusClientsQueues.busEws036ClientQueue,
                            queueOptions: {
                                durable: true,
                            },
                        },
                    }),
                },
                {
                    name: message_bus_services_1.MessageBusClients.busEws045Client,
                    imports: [config_1.ConfigModule],
                    inject: [config_1.ConfigService],
                    useFactory: (configService) => ({
                        transport: microservices_1.Transport.RMQ,
                        options: {
                            urls: [
                                `amqp://${configService.get('RABBIT_USER')}:${configService.get('RABBIT_PASSWORD')}@${configService.get('RABBIT_HOST')}:${configService.get('RABBIT_PORT')}`
                            ],
                            queue: message_bus_services_1.MessageBusClientsQueues.busEws045ClientQueue,
                            queueOptions: {
                                durable: true,
                            },
                        },
                    }),
                },
                {
                    name: message_bus_services_1.MessageBusClients.busEws006Client,
                    imports: [config_1.ConfigModule],
                    inject: [config_1.ConfigService],
                    useFactory: (configService) => ({
                        transport: microservices_1.Transport.RMQ,
                        options: {
                            urls: [
                                `amqp://${configService.get('RABBIT_USER')}:${configService.get('RABBIT_PASSWORD')}@${configService.get('RABBIT_HOST')}:${configService.get('RABBIT_PORT')}`
                            ],
                            queue: message_bus_services_1.MessageBusClientsQueues.busEws006ClientQueue,
                            queueOptions: {
                                durable: true,
                            },
                        },
                    }),
                }
            ]),
        ],
        providers: [
            bus_legacy_import_service_1.BusLegacyImportService,
            bus_draft_settings_read_service_1.BusDraftSettingsReadService,
            bus_device_import_service_1.BusDeviceImportService,
            bus_local_settings_import_service_1.BusLocalSettingsImportService,
            bus_delivery_import_service_1.BusDeliveryImportService,
            mlcondo_legacy_status_service_1.MlCondoLegacyStatusService,
            mlcondo_legacy_devices_service_1.MlCondoLegacyDevicesService,
            legacy_update_apk_service_1.BusLegacyUpdateApkService,
            legacy_purge_box_service_1.BusLegacyPurgeBoxService,
            legacy_status_cached_service_1.BusLegacyStatusCachedService,
            legacy_door_resolve_service_1.BusLegacyDoorResolveService,
            legacy_installation_service_1.BusLegacyInstallationService,
            wpp_message_service_1.BusWppMessageService,
            ss_user_service_1.BusSelfStorageUserService,
            transaction_service_1.BusSSTransactionService,
            checkout_service_1.BusCheckoutService,
            atrio_payment_result_service_1.BusAtrioPaymentResultService,
            atrio_actions_service_1.BusAtrioActionService,
            owner_payment_settings_service_1.BusOwnerPaymentSettingsService,
            ss_manager_service_1.BusSSManagerSerivce,
            ss_operation_service_1.BusOperationService,
            meta_webwhatsapp_api_service_1.BusMetaWebwhatsappService,
            legacy_condo_service_1.BusLegacyCondo,
            condo_admin_service_1.BusCondoAdmin,
            managers_for_open_operations_service_1.BusManagersForOpenOperationsService,
            legacy_draft_settings_service_1.BusLegacyDraftsettings,
            bus_draft_settings_service_1.BusDraftSettingsService,
            vsowner_service_1.BusVsOwer,
            vs_wpp_message_service_1.BusVsWppMessageService,
            fcm_message_service_1.BusFcmMessageService,
            fcm_ack_service_1.BusFcmAckService,
            gateway_checkout_service_1.BusGatewayCheckoutService,
            terminal_settings_service_1.BusTerminalSettingsService,
            ss_modulocker_service_1.BusModulockerService,
            ss_modulocker_service_2.BusSSModulockerService,
            device_secret_service_1.BusDeviceSecretService,
            ez_vault_service_1.BusEzVaultService,
            cheaper_service_1.BusCheaperService,
            bus_ml_group_service_1.BusMlGroupService,
            bus_device_settings_service_1.BusDeviceSettingsService,
            events_service_1.BusEventsService,
            ota_step_service_1.BusOtaStepService,
            device_keepalive_service_1.BusDeviceKeepaliveService,
            boxes_available_service_1.BusBoxesAvailableService,
            device_sim_service_1.BusDeviceSimService,
            platform_migration_dispatch_service_1.BusPlatformMigrationDispatchService,
            broker_credentials_service_1.BusDeviceBrokerCredentialsService,
            legacy_hardware_inventory_service_1.BusLegacyHardwareInventoryService,
            platform_migration_step_service_1.BusPlatformMigrationStepService,
            platform_migration_provision_result_service_1.BusPlatformMigrationProvisionResultService,
            legacy_delivery_import_service_1.BusLegacyDeliveryImportService,
            ml_legacy_cache_service_1.BusMlLegacyCacheService,
            condo_service_1.BusCondoService,
            modulocker_service_1.BusDelphiModulockerService,
            complement_default_service_1.BusComplementDefaultService,
            user_service_1.BusDelphiUserService,
            user_enroll_service_1.BusDelphiUserEnrollService,
            bus_qrcode_service_1.BusDelphiAppQrCodeService,
            bus_app_activation_service_2.BusDelphiAppActivationService,
            bus_app_login_service_2.BusDelphiAppLoginService,
            bus_app_user_service_2.BusDelphiAppUserService,
            bus_app_complement_service_2.BusDelphiAppComplementService,
            transaction_service_2.BusDelphiTransactionService,
            bus_integrator_service_1.Bus027IntegratorService,
            mqtt_cliente_service_1.BusMqttClientService,
            iot_caller_service_1.BusIotCallerService,
            device_outbox_service_1.BusDeviceOutboxService,
            device_status_service_1.BusDeviceStatusService,
            device_connectivity_service_1.BusDeviceConnectivityService,
            bus_target_version_service_1.Bus023TargetVersionService,
            delivery_cancel_service_1.BusDeliveryCancelService,
            delivery_renew_service_1.BusDeliveryRenewService,
            door_leftopened_resolve_service_1.BusDoorLeftOpenedResolveService,
            notify_ota_service_1.BusNotifyOtaService,
            firmware_update_notify_service_1.BusFirmwareUpdateNotifyService,
            platform_health_service_1.BusDeliveryFsmHealthService,
            platform_health_service_2.BusDeviceQueuesHealthService,
            delivery_inbox_service_1.BusDeliveryInboxService,
            resident_outbox_service_1.BusResidentOutboxService,
            delivery_create_failures_service_1.BusDeliveryCreateFailuresService,
            platform_health_service_3.BusNotificationHealthService,
            platform_notification_service_1.BusPlatformNotificationService,
            bus_service_settings_service_1.BusServiceSettingsService,
            device_system_log_service_1.BusDeviceSystemLogService,
            write_active_hash_service_1.BusWriteActiveHashService,
            delivery_service_1.BusDeliveryService,
            bus_condo_service_1.Bus034CondoService,
            bus_enroll_ticket_service_1.Bus034EnrollTicketService,
            bus_app_activation_service_1.Bus034AppActivationService,
            bus_app_login_service_1.Bus034AppLoginService,
            bus_app_user_service_1.Bus034AppUserService,
            bus_app_complement_service_1.Bus034AppComplementService,
            bus_unit_service_1.Bus034UnitService,
            bus_resident_service_1.Bus034ResidentService,
            bus_modulocker_service_1.Bus034ModulockerService,
            bus_installed_park_service_1.Bus034InstalledParkService,
            bus_wpp_chat_session_service_1.Bus034ChatSessionService,
            bus_agent_service_1.Bus034AgentService,
            bus_app_bff_legacy_service_1.BusAppBffLegacyService,
            bus_app_bff_condo_service_1.BusAppBffCondoService,
            bus_app_bff_delivery_service_1.BusAppBffDeliveryService,
            bus_app_bff_device_service_1.BusAppBffDeviceService,
            bus_app_bff_alert_service_1.BusAppBffAlertService,
            bus_app_bff_app_version_service_1.BusAppBffAppVersionService,
            bus_sms_service_1.BusSmsService,
            bus_app_bff_test_support_service_1.BusAppBffTestSupportService,
            enroll_resident_service_1.BusEnrollResidentService,
            enroll_session_link_service_1.BusEnrollSessionLinkService,
            resident_terms_accept_service_1.BusResidentTermsAcceptService,
            panel_door_open_token_service_1.BusPanelDoorOpenTokenService,
            terminal_door_open_token_service_1.BusTerminalDoorOpenTokenService,
            bus_mlsw_events_service_1.BusMlswEventsService,
            bus_mlsw_rents_service_1.BusMlswRentsService,
            bus_mlsw_modules_service_1.BusMlswModulesService,
            bus_mlsw_keepalive_service_1.BusMlswKeepaliveService,
            bus_mlsw_argus_frame_service_1.BusMlswArgusFrameService,
            mlsw_iot_caller_service_1.BusMlswIotCallerService,
            bus_modem_keepalive_service_1.BusModemKeepaliveService,
            bus_modem_telemetry_service_1.BusModemTelemetryService,
            bus_modem_local_settings_service_1.BusModemLocalSettingsService,
            bus_modem_reset_pulse_service_1.BusModemResetPulseService,
            bus_modem_service_1.BusModemService,
            modem_iot_caller_service_1.BusModemIotCallerService,
            bus_modem_broker_event_service_1.BusModemBrokerEventService,
            bus_modem_broker_sessions_service_1.BusModemBrokerSessionsService,
            bus_backoffice_users_by_profiles_service_1.BusBackofficeUsersByProfilesService,
        ],
        exports: [
            bus_legacy_import_service_1.BusLegacyImportService,
            bus_draft_settings_read_service_1.BusDraftSettingsReadService,
            bus_device_import_service_1.BusDeviceImportService,
            bus_local_settings_import_service_1.BusLocalSettingsImportService,
            bus_delivery_import_service_1.BusDeliveryImportService,
            mlcondo_legacy_status_service_1.MlCondoLegacyStatusService,
            mlcondo_legacy_devices_service_1.MlCondoLegacyDevicesService,
            legacy_update_apk_service_1.BusLegacyUpdateApkService,
            legacy_purge_box_service_1.BusLegacyPurgeBoxService,
            legacy_status_cached_service_1.BusLegacyStatusCachedService,
            legacy_door_resolve_service_1.BusLegacyDoorResolveService,
            legacy_installation_service_1.BusLegacyInstallationService,
            wpp_message_service_1.BusWppMessageService,
            ss_user_service_1.BusSelfStorageUserService,
            transaction_service_1.BusSSTransactionService,
            checkout_service_1.BusCheckoutService,
            atrio_payment_result_service_1.BusAtrioPaymentResultService,
            atrio_actions_service_1.BusAtrioActionService,
            owner_payment_settings_service_1.BusOwnerPaymentSettingsService,
            ss_manager_service_1.BusSSManagerSerivce,
            ss_operation_service_1.BusOperationService,
            meta_webwhatsapp_api_service_1.BusMetaWebwhatsappService,
            legacy_condo_service_1.BusLegacyCondo,
            condo_admin_service_1.BusCondoAdmin,
            managers_for_open_operations_service_1.BusManagersForOpenOperationsService,
            legacy_draft_settings_service_1.BusLegacyDraftsettings,
            bus_draft_settings_service_1.BusDraftSettingsService,
            vsowner_service_1.BusVsOwer,
            vs_wpp_message_service_1.BusVsWppMessageService,
            fcm_message_service_1.BusFcmMessageService,
            fcm_ack_service_1.BusFcmAckService,
            gateway_checkout_service_1.BusGatewayCheckoutService,
            terminal_settings_service_1.BusTerminalSettingsService,
            ss_modulocker_service_1.BusModulockerService,
            ss_modulocker_service_2.BusSSModulockerService,
            device_secret_service_1.BusDeviceSecretService,
            ez_vault_service_1.BusEzVaultService,
            cheaper_service_1.BusCheaperService,
            bus_ml_group_service_1.BusMlGroupService,
            bus_device_settings_service_1.BusDeviceSettingsService,
            events_service_1.BusEventsService,
            ota_step_service_1.BusOtaStepService,
            device_keepalive_service_1.BusDeviceKeepaliveService,
            boxes_available_service_1.BusBoxesAvailableService,
            device_sim_service_1.BusDeviceSimService,
            platform_migration_dispatch_service_1.BusPlatformMigrationDispatchService,
            broker_credentials_service_1.BusDeviceBrokerCredentialsService,
            legacy_hardware_inventory_service_1.BusLegacyHardwareInventoryService,
            platform_migration_step_service_1.BusPlatformMigrationStepService,
            platform_migration_provision_result_service_1.BusPlatformMigrationProvisionResultService,
            legacy_delivery_import_service_1.BusLegacyDeliveryImportService,
            ml_legacy_cache_service_1.BusMlLegacyCacheService,
            condo_service_1.BusCondoService,
            modulocker_service_1.BusDelphiModulockerService,
            complement_default_service_1.BusComplementDefaultService,
            user_service_1.BusDelphiUserService,
            user_enroll_service_1.BusDelphiUserEnrollService,
            bus_qrcode_service_1.BusDelphiAppQrCodeService,
            bus_app_activation_service_2.BusDelphiAppActivationService,
            bus_app_login_service_2.BusDelphiAppLoginService,
            bus_app_user_service_2.BusDelphiAppUserService,
            bus_app_complement_service_2.BusDelphiAppComplementService,
            transaction_service_2.BusDelphiTransactionService,
            bus_integrator_service_1.Bus027IntegratorService,
            mqtt_cliente_service_1.BusMqttClientService,
            iot_caller_service_1.BusIotCallerService,
            device_outbox_service_1.BusDeviceOutboxService,
            device_status_service_1.BusDeviceStatusService,
            device_connectivity_service_1.BusDeviceConnectivityService,
            bus_target_version_service_1.Bus023TargetVersionService,
            delivery_cancel_service_1.BusDeliveryCancelService,
            delivery_renew_service_1.BusDeliveryRenewService,
            door_leftopened_resolve_service_1.BusDoorLeftOpenedResolveService,
            notify_ota_service_1.BusNotifyOtaService,
            firmware_update_notify_service_1.BusFirmwareUpdateNotifyService,
            platform_health_service_1.BusDeliveryFsmHealthService,
            platform_health_service_2.BusDeviceQueuesHealthService,
            delivery_inbox_service_1.BusDeliveryInboxService,
            resident_outbox_service_1.BusResidentOutboxService,
            delivery_create_failures_service_1.BusDeliveryCreateFailuresService,
            platform_health_service_3.BusNotificationHealthService,
            platform_notification_service_1.BusPlatformNotificationService,
            bus_service_settings_service_1.BusServiceSettingsService,
            device_system_log_service_1.BusDeviceSystemLogService,
            write_active_hash_service_1.BusWriteActiveHashService,
            delivery_service_1.BusDeliveryService,
            bus_condo_service_1.Bus034CondoService,
            bus_enroll_ticket_service_1.Bus034EnrollTicketService,
            bus_app_activation_service_1.Bus034AppActivationService,
            bus_app_login_service_1.Bus034AppLoginService,
            bus_app_user_service_1.Bus034AppUserService,
            bus_app_complement_service_1.Bus034AppComplementService,
            bus_unit_service_1.Bus034UnitService,
            bus_resident_service_1.Bus034ResidentService,
            bus_modulocker_service_1.Bus034ModulockerService,
            bus_installed_park_service_1.Bus034InstalledParkService,
            bus_wpp_chat_session_service_1.Bus034ChatSessionService,
            bus_agent_service_1.Bus034AgentService,
            bus_app_bff_legacy_service_1.BusAppBffLegacyService,
            bus_app_bff_condo_service_1.BusAppBffCondoService,
            bus_app_bff_delivery_service_1.BusAppBffDeliveryService,
            bus_app_bff_device_service_1.BusAppBffDeviceService,
            bus_app_bff_alert_service_1.BusAppBffAlertService,
            bus_app_bff_app_version_service_1.BusAppBffAppVersionService,
            bus_sms_service_1.BusSmsService,
            bus_app_bff_test_support_service_1.BusAppBffTestSupportService,
            enroll_resident_service_1.BusEnrollResidentService,
            enroll_session_link_service_1.BusEnrollSessionLinkService,
            resident_terms_accept_service_1.BusResidentTermsAcceptService,
            panel_door_open_token_service_1.BusPanelDoorOpenTokenService,
            terminal_door_open_token_service_1.BusTerminalDoorOpenTokenService,
            bus_mlsw_events_service_1.BusMlswEventsService,
            bus_mlsw_rents_service_1.BusMlswRentsService,
            bus_mlsw_modules_service_1.BusMlswModulesService,
            bus_mlsw_keepalive_service_1.BusMlswKeepaliveService,
            bus_mlsw_argus_frame_service_1.BusMlswArgusFrameService,
            mlsw_iot_caller_service_1.BusMlswIotCallerService,
            bus_modem_keepalive_service_1.BusModemKeepaliveService,
            bus_modem_telemetry_service_1.BusModemTelemetryService,
            bus_modem_local_settings_service_1.BusModemLocalSettingsService,
            bus_modem_reset_pulse_service_1.BusModemResetPulseService,
            bus_modem_service_1.BusModemService,
            modem_iot_caller_service_1.BusModemIotCallerService,
            bus_modem_broker_event_service_1.BusModemBrokerEventService,
            bus_modem_broker_sessions_service_1.BusModemBrokerSessionsService,
            bus_backoffice_users_by_profiles_service_1.BusBackofficeUsersByProfilesService,
        ]
    })
], MessageBusModule);
//# sourceMappingURL=message-bus.module.js.map