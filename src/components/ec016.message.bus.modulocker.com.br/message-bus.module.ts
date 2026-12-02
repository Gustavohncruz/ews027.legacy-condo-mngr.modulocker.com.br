import { Global, Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { MlCondoLegacyStatusService } from "./modulocker/mlcondo-legacy-status/mlcondo-legacy-status.service";
import { MlCondoLegacyDevicesService } from "./modulocker/mlcondo-legacy-devices/mlcondo-legacy-devices.service";
import { BusLegacyUpdateApkService } from "./ews005/legacy-update-apk/legacy-update-apk.service";
import { BusLegacyPurgeBoxService } from "./ews005/legacy-purge-box/legacy-purge-box.service";
import { BusLegacyStatusCachedService } from "./ews005/legacy-status-cached/legacy-status-cached.service";
import { BusLegacyDoorResolveService } from "./ews005/legacy-door-resolve/legacy-door-resolve.service";
import { BusLegacyInstallationService } from "./ews005/legacy-installation/legacy-installation.service";
import { MessageBusClients, MessageBusClientsQueues } from "./message-bus-services";
import { BusWppMessageService } from "./wpp-message/wpp-message.service";
import { BusEnrollResidentService } from "./ews003/enroll-resident/enroll-resident.service";
import { BusEnrollSessionLinkService } from "./ews003/enroll-session-link/enroll-session-link.service";
import { BusResidentTermsAcceptService } from "./ews003/resident-terms-accept/resident-terms-accept.service";
import { BusPanelDoorOpenTokenService } from "./ews003/panel-door-open-token/panel-door-open-token.service";
import { BusTerminalDoorOpenTokenService } from "./ews003/terminal-door-open-token/terminal-door-open-token.service";
import { BusSelfStorageUserService } from "./self-storage/ss-user/ss-user.service";
import { BusSSTransactionService } from "./self-storage/transaction/transaction.service";
import { BusCheckoutService } from "./payment/checkout/checkout.service";
import { BusAtrioPaymentResultService } from "./modulocker/atrio-payment-result/atrio-payment-result.service";
import { BusAtrioActionService } from "./modulocker/atrio/atrio-actions.service";
import { BusOwnerPaymentSettingsService } from "./payment/owner-payment-settings/owner-payment-settings.service";
import { BusSSManagerSerivce } from "./ss-manager/ss-manager.service";
import { BusOperationService } from "./self-storage/operation/ss-operation.service";
import { BusMetaWebwhatsappService } from "./meta-webwhatsapp-api/meta-webwhatsapp-api.service";
import { BusLegacyCondo } from "./legacy-condo/legacy-condo.service";
import { BusCondoAdmin } from "./condo-admin/condo-admin.service";
import { BusManagersForOpenOperationsService } from "./managers-for-open-operations/managers-for-open-operations.service";
import { BusLegacyDraftsettings } from "./legacy-draft-settings/legacy-draft-settings.service";
import { BusDraftSettingsService } from "./ews005/draft-settings/bus-draft-settings.service";
import { BusVsOwer } from "./vsowner/vsowner.service";
import { BusVsWppMessageService } from "./wpp-message/vs-wpp-message.service";
import { BusFcmMessageService } from "./fcm-message/fcm-message.service";
import { BusFcmAckService } from "./fcm-message/fcm-ack.service";
import { BusGatewayCheckoutService } from "./payment-gateway/gateway-checkout.service";
import { BusTerminalSettingsService } from "./payment-gateway/terminal/terminal-settings.service";
import { BusModulockerService } from "./modulocker/ss-modulocker/ss-modulocker.service";
import { BusSSModulockerService } from "./self-storage/modulocker/ss-modulocker.service";
import { BusDeviceSecretService } from "./ews007/device-secret/device-secret.service";
import { BusEzVaultService } from "./ews007/ez-vault/ez-vault.service";
import { BusCheaperService } from "./ews007/cheaper/cheaper.service";
import { BusMlGroupService } from "./ews008/ml-group/bus-ml-group.service";
import { BusMlLegacyCacheService } from "./ews026/ml-legacy-cache/ml-legacy-cache.service";
import { BusMqttClientService } from "./ews033/mqtt-client/mqtt-cliente.service";
import { BusDeviceSettingsService } from "./ews008/device-settings/bus-device-settings.service";
import { BusIotCallerService } from "./ews033/iot-caller/iot-caller.service";
import { BusEventsService } from "./ews008/events/events.service";
import { BusOtaStepService } from "./ews023/ota-step/ota-step.service";
import { BusDeviceKeepaliveService } from "./ews008/device-keepalive/device-keepalive.service";
import { BusCondoService } from "./ews027/condo/condo.service";
import { BusDeliveryService } from "./ews006/delivery.service";
import { BusDeviceOutboxService } from "./ews033/device-outbox/device-outbox.service";
import { BusDeviceStatusService } from "./ews033/device-status/device-status.service";
import { BusDeviceConnectivityService } from "./ews033/device-connectivity/device-connectivity.service";
import { Bus023TargetVersionService } from "./ews023/target-version/bus-target-version.service";
import { BusDeliveryCancelService } from "./ews033/delivery-cancel/delivery-cancel.service";
import { BusDeliveryRenewService } from "./ews033/delivery-renew/delivery-renew.service";
import { BusWriteActiveHashService } from "./ews033/write-active-hash/write-active-hash.service";
import { BusDoorLeftOpenedResolveService } from "./ews033/door-leftopened-resolve/door-leftopened-resolve.service";
import { BusNotifyOtaService } from "./ews033/notify-ota/notify-ota.service";
import { BusDeliveryFsmHealthService } from "./ews006/platform-health/platform-health.service";
import { BusDeviceQueuesHealthService } from "./ews033/platform-health/platform-health.service";
import { BusDeliveryInboxService } from "./ews033/delivery-inbox/delivery-inbox.service";
import { BusResidentOutboxService } from "./ews033/resident-outbox/resident-outbox.service";
import { BusDeliveryCreateFailuresService } from "./ews006/delivery-create-failures/delivery-create-failures.service";
import { BusNotificationHealthService } from "./ews003/platform-health/platform-health.service";
import { BusPlatformNotificationService } from "./ews003/platform-notification/platform-notification.service";
import { BusServiceSettingsService } from "./service-settings/bus-service-settings.service";
import { BusDeviceSystemLogService } from "./ews033/device-system-log/device-system-log.service";
import { BusFirmwareUpdateNotifyService } from "./ews033/firmware-update-notify/firmware-update-notify.service";
import { Bus034CondoService } from "./ews034/condo/bus-condo.service";
import { Bus034EnrollTicketService } from "./ews034/modulocker/bus-enroll-ticket.service";
import { Bus034AppActivationService } from "./ews034/app-activation/bus-app-activation.service";
import { Bus034AppLoginService } from "./ews034/app-login/bus-app-login.service";
import { Bus034AppUserService } from "./ews034/app-user/bus-app-user.service";
import { Bus034AppComplementService } from "./ews034/app-complement/bus-app-complement.service";
import { Bus034UnitService } from "./ews034/units/bus-unit.service";
import { Bus034ResidentService } from "./ews034/residents/bus-resident.service";
import { Bus034ChatSessionService } from "./ews034/wpp-chat-session/bus-wpp-chat-session.service";
import { Bus034ModulockerService } from "./ews034/modulocker/bus-modulocker.service";
import { Bus034InstalledParkService } from "./ews034/modulocker/bus-installed-park.service";
import { Bus034AgentService } from "./ews034/agent/bus-agent.service";
import { BusAppBffLegacyService } from "./app-bff/bus-app-bff-legacy.service";
import { BusAppBffCondoService } from "./app-bff/bus-app-bff-condo.service";
import { BusAppBffDeliveryService } from "./app-bff/bus-app-bff-delivery.service";
import { BusAppBffDeviceService } from "./app-bff/bus-app-bff-device.service";
import { BusAppBffAlertService } from "./app-bff/bus-app-bff-alert.service";
import { BusAppBffAppVersionService } from "./app-bff/bus-app-bff-app-version.service";
import { BusSmsService } from "./app-bff/bus-sms.service";
import { BusAppBffTestSupportService } from "./app-bff/bus-app-bff-test-support.service";
import { BusDelphiModulockerService } from "./ews027/modulocker/modulocker.service";
import { BusComplementDefaultService } from "./ews027/complement-default/complement-default.service";
import { BusDelphiUserService } from "./ews027/user/user.service";
import { BusDelphiUserEnrollService } from "./ews027/user/user-enroll.service";
import { BusDelphiAppQrCodeService } from "./ews027/modulocker/bus-qrcode.service";
import { BusDelphiAppActivationService } from "./ews027/app-activation/bus-app-activation.service";
import { BusDelphiAppLoginService } from "./ews027/app-login/bus-app-login.service";
import { BusDelphiAppUserService } from "./ews027/app-user/bus-app-user.service";
import { BusDelphiAppComplementService } from "./ews027/app-complement/bus-app-complement.service";
import { BusDelphiTransactionService } from "./ews027/transaction/transaction.service";
import { BusBoxesAvailableService } from "./ews008/boxes-available/boxes-available.service";
import { BusDeviceSimService } from "./ews008/device-sim/device-sim.service";
import { BusPlatformMigrationDispatchService } from "./ews005/platform-migration/platform-migration-dispatch.service";
import { BusDeviceBrokerCredentialsService } from "./ews008/platform-migration/broker-credentials.service";
import { BusLegacyHardwareInventoryService } from "./ews008/platform-migration/legacy-hardware-inventory.service";
import { BusPlatformMigrationStepService } from "./ews023/platform-migration/platform-migration-step.service";
import { BusPlatformMigrationProvisionResultService } from "./ews023/platform-migration/platform-migration-provision-result.service";
import { BusLegacyDeliveryImportService } from "./ews006/legacy-delivery-import/legacy-delivery-import.service";
import { BusLegacyImportService } from "./ews027/legacy-import/bus-legacy-import.service";
import { BusDraftSettingsReadService } from "./ews005/legacy-import/bus-draft-settings-read.service";
import { BusDeviceImportService } from "./ews008/legacy-import/bus-device-import.service";
import { BusLocalSettingsImportService } from "./ews033/legacy-import/bus-local-settings-import.service";
import { BusDeliveryImportService } from "./ews006/legacy-import/bus-delivery-import.service";
import { BusMlswEventsService } from "./ews008/mlsw-events/bus-mlsw-events.service";
import { BusMlswRentsService } from "./ews008/mlsw-rents/bus-mlsw-rents.service";
import { BusMlswModulesService } from "./ews008/mlsw-modules/bus-mlsw-modules.service";
import { BusMlswKeepaliveService } from "./ews008/mlsw-keepalive/bus-mlsw-keepalive.service";
import { BusMlswArgusFrameService } from "./ews033/mlsw-argus-frame/bus-mlsw-argus-frame.service";
import { BusMlswIotCallerService } from "./ews033/mlsw-iot-caller/mlsw-iot-caller.service";
import { BusModemKeepaliveService } from "./ews045/modem/bus-modem-keepalive.service";
import { BusModemTelemetryService } from "./ews045/modem/bus-modem-telemetry.service";
import { BusModemLocalSettingsService } from "./ews045/modem/bus-modem-local-settings.service";
import { BusModemResetPulseService } from "./ews045/modem/bus-modem-reset-pulse.service";
import { BusModemService } from "./ews045/modem/bus-modem.service";
import { BusModemIotCallerService } from "./ews033/modem-iot-caller/modem-iot-caller.service";
import { Bus027IntegratorService } from "./ews027/integrator/bus-integrator.service";
import { BusModemBrokerEventService } from "./ews045/modem-broker-event/bus-modem-broker-event.service";
import { BusModemBrokerSessionsService } from "./ews033/modem-broker-sessions/bus-modem-broker-sessions.service";
import { BusBackofficeUsersByProfilesService } from "./ews002/backoffice-users-by-profiles/bus-backoffice-users-by-profiles.service";

@Global()
@Module({
    imports: [
        // Registrar um Client para cada serviço
        ClientsModule.registerAsync([
            {
                name: MessageBusClients.busClient,
                imports: [ConfigModule],
                inject: [ConfigService],
                useFactory: (configService: ConfigService) => ({
                    transport: Transport.RMQ,
                    options: {
                        urls: [
                            `amqp://${configService.get<string>('RABBIT_USER')}:${configService.get<string>('RABBIT_PASSWORD')}@${configService.get<string>('RABBIT_HOST')}:${configService.get<number>('RABBIT_PORT')}`
                        ],
                        queue: MessageBusClientsQueues.busClientQueue,
                        queueOptions: {
                            durable: true,
                        },
                    },
                }),
            },
            {
                name: MessageBusClients.busWppClient,
                imports: [ConfigModule],
                inject: [ConfigService],
                useFactory: (configService: ConfigService) => ({
                    transport: Transport.RMQ,
                    options: {
                        urls: [
                            `amqp://${configService.get<string>('RABBIT_USER')}:${configService.get<string>('RABBIT_PASSWORD')}@${configService.get<string>('RABBIT_HOST')}:${configService.get<number>('RABBIT_PORT')}`
                        ],
                        queue: MessageBusClientsQueues.busWppClientQueue,
                        queueOptions: {
                            durable: true,
                        },
                    },
                }),
            },
            {
                name: MessageBusClients.busSelfStorageClient,
                imports: [ConfigModule],
                inject: [ConfigService],
                useFactory: (configService: ConfigService) => ({
                    transport: Transport.RMQ,
                    options: {
                        urls: [
                            `amqp://${configService.get<string>('RABBIT_USER')}:${configService.get<string>('RABBIT_PASSWORD')}@${configService.get<string>('RABBIT_HOST')}:${configService.get<number>('RABBIT_PORT')}`
                        ],
                        queue: MessageBusClientsQueues.busSelfStorageClientQueue,
                        queueOptions: {
                            durable: true,
                        },
                    },
                }),
            },
            {
                name: MessageBusClients.busPaymentClient,
                imports: [ConfigModule],
                inject: [ConfigService],
                useFactory: (configService: ConfigService) => ({
                    transport: Transport.RMQ,
                    options: {
                        urls: [
                            `amqp://${configService.get<string>('RABBIT_USER')}:${configService.get<string>('RABBIT_PASSWORD')}@${configService.get<string>('RABBIT_HOST')}:${configService.get<number>('RABBIT_PORT')}`
                        ],
                        queue: MessageBusClientsQueues.busPaymentClientQueue,
                        queueOptions: {
                            durable: true,
                        },
                    },
                }),
            },
            {
                name: MessageBusClients.busUserClient,
                imports: [ConfigModule],
                inject: [ConfigService],
                useFactory: (configService: ConfigService) => ({
                    transport: Transport.RMQ,
                    options: {
                        urls: [
                            `amqp://${configService.get<string>('RABBIT_USER')}:${configService.get<string>('RABBIT_PASSWORD')}@${configService.get<string>('RABBIT_HOST')}:${configService.get<number>('RABBIT_PORT')}`
                        ],
                        queue: MessageBusClientsQueues.busUserClientQueue,
                        queueOptions: {
                            durable: true,
                        },
                    },
                }),
            },
            {
                name: MessageBusClients.busEws007Client,
                imports: [ConfigModule],
                inject: [ConfigService],
                useFactory: (configService: ConfigService) => ({
                    transport: Transport.RMQ,
                    options: {
                        urls: [
                            `amqp://${configService.get<string>('RABBIT_USER')}:${configService.get<string>('RABBIT_PASSWORD')}@${configService.get<string>('RABBIT_HOST')}:${configService.get<number>('RABBIT_PORT')}`
                        ],
                        queue: MessageBusClientsQueues.busEws007ClientQueue,
                        queueOptions: {
                            durable: true,
                        },
                    },
                }),
            },
            {
                name: MessageBusClients.busEws008Client,
                imports: [ConfigModule],
                inject: [ConfigService],
                useFactory: (configService: ConfigService) => ({
                    transport: Transport.RMQ,
                    options: {
                        urls: [
                            `amqp://${configService.get<string>('RABBIT_USER')}:${configService.get<string>('RABBIT_PASSWORD')}@${configService.get<string>('RABBIT_HOST')}:${configService.get<number>('RABBIT_PORT')}`
                        ],
                        queue: MessageBusClientsQueues.busEws008ClientQueue,
                        queueOptions: {
                            durable: true,
                        },
                    },
                }),
            },
            {
                name: MessageBusClients.busEws023Client,
                imports: [ConfigModule],
                inject: [ConfigService],
                useFactory: (configService: ConfigService) => ({
                    transport: Transport.RMQ,
                    options: {
                        urls: [
                            `amqp://${configService.get<string>('RABBIT_USER')}:${configService.get<string>('RABBIT_PASSWORD')}@${configService.get<string>('RABBIT_HOST')}:${configService.get<number>('RABBIT_PORT')}`
                        ],
                        queue: MessageBusClientsQueues.busEws023ClientQueue,
                        queueOptions: {
                            durable: true,
                        },
                    },
                }),
            },
            {
                name: MessageBusClients.busEws026Client,
                imports: [ConfigModule],
                inject: [ConfigService],
                useFactory: (configService: ConfigService) => ({
                    transport: Transport.RMQ,
                    options: {
                        urls: [
                            `amqp://${configService.get<string>('RABBIT_USER')}:${configService.get<string>('RABBIT_PASSWORD')}@${configService.get<string>('RABBIT_HOST')}:${configService.get<number>('RABBIT_PORT')}`
                        ],
                        queue: MessageBusClientsQueues.busEws026ClientQueue,
                        queueOptions: {
                            durable: true,
                        },
                    },
                }),
            },
            {
                name: MessageBusClients.busEws027Client,
                imports: [ConfigModule],
                inject: [ConfigService],
                useFactory: (configService: ConfigService) => ({
                    transport: Transport.RMQ,
                    options: {
                        urls: [
                            `amqp://${configService.get<string>('RABBIT_USER')}:${configService.get<string>('RABBIT_PASSWORD')}@${configService.get<string>('RABBIT_HOST')}:${configService.get<number>('RABBIT_PORT')}`
                        ],
                        queue: MessageBusClientsQueues.busEws027ClientQueue,
                        queueOptions: {
                            durable: true,
                        },
                    },
                }),
            },
            {
                name: MessageBusClients.busEws032Client,
                imports: [ConfigModule],
                inject: [ConfigService],
                useFactory: (configService: ConfigService) => ({
                    transport: Transport.RMQ,
                    options: {
                        urls: [
                            `amqp://${configService.get<string>('RABBIT_USER')}:${configService.get<string>('RABBIT_PASSWORD')}@${configService.get<string>('RABBIT_HOST')}:${configService.get<number>('RABBIT_PORT')}`
                        ],
                        queue: MessageBusClientsQueues.busEws032ClientQueue,
                        queueOptions: {
                            durable: true,
                        },
                    },
                }),
            },
            {
                name: MessageBusClients.busEws033Client,
                imports: [ConfigModule],
                inject: [ConfigService],
                useFactory: (configService: ConfigService) => ({
                    transport: Transport.RMQ,
                    options: {
                        urls: [
                            `amqp://${configService.get<string>('RABBIT_USER')}:${configService.get<string>('RABBIT_PASSWORD')}@${configService.get<string>('RABBIT_HOST')}:${configService.get<number>('RABBIT_PORT')}`
                        ],
                        queue: MessageBusClientsQueues.busEws033ClientQueue,
                        queueOptions: {
                            durable: true,
                        },
                    },
                }),
            },
            {
                name: MessageBusClients.busEws034Client,
                imports: [ConfigModule],
                inject: [ConfigService],
                useFactory: (configService: ConfigService) => ({
                    transport: Transport.RMQ,
                    options: {
                        urls: [
                            `amqp://${configService.get<string>('RABBIT_USER')}:${configService.get<string>('RABBIT_PASSWORD')}@${configService.get<string>('RABBIT_HOST')}:${configService.get<number>('RABBIT_PORT')}`
                        ],
                        queue: MessageBusClientsQueues.busEws034ClientQueue,
                        queueOptions: {
                            durable: true,
                        },
                    },
                }),
            },
            {
                name: MessageBusClients.busEws036Client,
                imports: [ConfigModule],
                inject: [ConfigService],
                useFactory: (configService: ConfigService) => ({
                    transport: Transport.RMQ,
                    options: {
                        urls: [
                            `amqp://${configService.get<string>('RABBIT_USER')}:${configService.get<string>('RABBIT_PASSWORD')}@${configService.get<string>('RABBIT_HOST')}:${configService.get<number>('RABBIT_PORT')}`
                        ],
                        queue: MessageBusClientsQueues.busEws036ClientQueue,
                        queueOptions: {
                            durable: true,
                        },
                    },
                }),
            },
            {
                name: MessageBusClients.busEws045Client,
                imports: [ConfigModule],
                inject: [ConfigService],
                useFactory: (configService: ConfigService) => ({
                    transport: Transport.RMQ,
                    options: {
                        urls: [
                            `amqp://${configService.get<string>('RABBIT_USER')}:${configService.get<string>('RABBIT_PASSWORD')}@${configService.get<string>('RABBIT_HOST')}:${configService.get<number>('RABBIT_PORT')}`
                        ],
                        queue: MessageBusClientsQueues.busEws045ClientQueue,
                        queueOptions: {
                            durable: true,
                        },
                    },
                }),
            },
            //
            {
                name: MessageBusClients.busEws006Client,
                imports: [ConfigModule],
                inject: [ConfigService],
                useFactory: (configService: ConfigService) => ({
                    transport: Transport.RMQ,
                    options: {
                        urls: [
                            `amqp://${configService.get<string>('RABBIT_USER')}:${configService.get<string>('RABBIT_PASSWORD')}@${configService.get<string>('RABBIT_HOST')}:${configService.get<number>('RABBIT_PORT')}`
                        ],
                        queue: MessageBusClientsQueues.busEws006ClientQueue,
                        queueOptions: {
                            durable: true,
                        },
                    },
                }),                
            }
        ]),
    ],
    providers: [
        BusLegacyImportService,
        BusDraftSettingsReadService,
        BusDeviceImportService,
        BusLocalSettingsImportService,
        BusDeliveryImportService,
        MlCondoLegacyStatusService,
        MlCondoLegacyDevicesService,
        BusLegacyUpdateApkService,
        BusLegacyPurgeBoxService,
        BusLegacyStatusCachedService,
        BusLegacyDoorResolveService,
        BusLegacyInstallationService,
        BusWppMessageService,
        BusSelfStorageUserService,
        BusSSTransactionService,
        BusCheckoutService,
        BusAtrioPaymentResultService,
        BusAtrioActionService,
        BusOwnerPaymentSettingsService,
        BusSSManagerSerivce,
        BusOperationService,
        BusMetaWebwhatsappService,
        BusLegacyCondo,
        BusCondoAdmin,
        BusManagersForOpenOperationsService,
        BusLegacyDraftsettings,
        BusDraftSettingsService,
        BusVsOwer,
        BusVsWppMessageService,
        BusFcmMessageService,
        BusFcmAckService,
        BusGatewayCheckoutService,
        BusTerminalSettingsService,
        BusModulockerService,
        BusSSModulockerService,
        
        // Ews007
        BusDeviceSecretService,
        BusEzVaultService,
        BusCheaperService,

        // Ews008
        BusMlGroupService,
        BusDeviceSettingsService,
        BusEventsService,
        BusOtaStepService,
        BusDeviceKeepaliveService,
        BusBoxesAvailableService,
        BusDeviceSimService,

        // Migracao de Plataforma (contratos M01)
        BusPlatformMigrationDispatchService,
        BusDeviceBrokerCredentialsService,
        BusLegacyHardwareInventoryService,
        BusPlatformMigrationStepService,
        BusPlatformMigrationProvisionResultService,
        BusLegacyDeliveryImportService,

        // Ews026
        BusMlLegacyCacheService,

        // Ews027
        BusCondoService,
        BusDelphiModulockerService,
        BusComplementDefaultService,
        BusDelphiUserService,
        BusDelphiUserEnrollService,
        BusDelphiAppQrCodeService,
        BusDelphiAppActivationService,
        BusDelphiAppLoginService,
        BusDelphiAppUserService,
        BusDelphiAppComplementService,
        BusDelphiTransactionService,
        Bus027IntegratorService,

        //Ews033
        BusMqttClientService,
        BusIotCallerService,
        BusDeviceOutboxService,
        BusDeviceStatusService,
        BusDeviceConnectivityService,
        Bus023TargetVersionService,
        BusDeliveryCancelService,
        BusDeliveryRenewService,
        BusDoorLeftOpenedResolveService,
        BusNotifyOtaService,
        BusFirmwareUpdateNotifyService,
        BusDeliveryFsmHealthService,
        BusDeviceQueuesHealthService,
        BusDeliveryInboxService,
        BusResidentOutboxService,
        BusDeliveryCreateFailuresService,
        BusNotificationHealthService,
        BusPlatformNotificationService,
        BusServiceSettingsService,
        BusDeviceSystemLogService,
        BusWriteActiveHashService,

        //Ews006
        BusDeliveryService,

        // Ews034
        Bus034CondoService,
        Bus034EnrollTicketService,
        Bus034AppActivationService,
        Bus034AppLoginService,
        Bus034AppUserService,
        Bus034AppComplementService,
        Bus034UnitService,
        Bus034ResidentService,
        Bus034ModulockerService,
        Bus034InstalledParkService,
        Bus034ChatSessionService,
        Bus034AgentService,
        BusAppBffLegacyService,
        BusAppBffCondoService,
        BusAppBffDeliveryService,
        BusAppBffDeviceService,
        BusAppBffAlertService,
        BusAppBffAppVersionService,
        BusSmsService,
        BusAppBffTestSupportService,

        // Ews003
        BusEnrollResidentService,
        BusEnrollSessionLinkService,
        BusResidentTermsAcceptService,
        BusPanelDoorOpenTokenService,
        BusTerminalDoorOpenTokenService,

        // MLSW
        BusMlswEventsService,
        BusMlswRentsService,
        BusMlswModulesService,
        BusMlswKeepaliveService,
        BusMlswArgusFrameService,
        BusMlswIotCallerService,
        BusModemKeepaliveService,
        BusModemTelemetryService,
        BusModemLocalSettingsService,
        BusModemResetPulseService,
        BusModemService,
        BusModemIotCallerService,
        BusModemBrokerEventService,
        BusModemBrokerSessionsService,
        BusBackofficeUsersByProfilesService,
    ],
    exports: [
        BusLegacyImportService,
        BusDraftSettingsReadService,
        BusDeviceImportService,
        BusLocalSettingsImportService,
        BusDeliveryImportService,
        MlCondoLegacyStatusService,
        MlCondoLegacyDevicesService,
        BusLegacyUpdateApkService,
        BusLegacyPurgeBoxService,
        BusLegacyStatusCachedService,
        BusLegacyDoorResolveService,
        BusLegacyInstallationService,
        BusWppMessageService,
        BusSelfStorageUserService,
        BusSSTransactionService,
        BusCheckoutService,
        BusAtrioPaymentResultService,
        BusAtrioActionService,
        BusOwnerPaymentSettingsService,
        BusSSManagerSerivce,
        BusOperationService,
        BusMetaWebwhatsappService,
        BusLegacyCondo,
        BusCondoAdmin,
        BusManagersForOpenOperationsService,
        BusLegacyDraftsettings,
        BusDraftSettingsService,
        BusVsOwer,
        BusVsWppMessageService,
        BusFcmMessageService,
        BusFcmAckService,
        BusGatewayCheckoutService,
        BusTerminalSettingsService,
        BusModulockerService,
        BusSSModulockerService,

        // Ews007
        BusDeviceSecretService,
        BusEzVaultService,
        BusCheaperService,

        // Ews008
        BusMlGroupService,
        BusDeviceSettingsService,
        BusEventsService,
        BusOtaStepService,
        BusDeviceKeepaliveService,
        BusBoxesAvailableService,
        BusDeviceSimService,

        // Migracao de Plataforma (contratos M01)
        BusPlatformMigrationDispatchService,
        BusDeviceBrokerCredentialsService,
        BusLegacyHardwareInventoryService,
        BusPlatformMigrationStepService,
        BusPlatformMigrationProvisionResultService,
        BusLegacyDeliveryImportService,
        
        // Ews026
        BusMlLegacyCacheService,

        // Ews027
        BusCondoService,
        BusDelphiModulockerService,
        BusComplementDefaultService,
        BusDelphiUserService,
        BusDelphiUserEnrollService,
        BusDelphiAppQrCodeService,
        BusDelphiAppActivationService,
        BusDelphiAppLoginService,
        BusDelphiAppUserService,
        BusDelphiAppComplementService,
        BusDelphiTransactionService,
        Bus027IntegratorService,

        //Ews033
        BusMqttClientService,
        BusIotCallerService,
        BusDeviceOutboxService,
        BusDeviceStatusService,
        BusDeviceConnectivityService,
        Bus023TargetVersionService,
        BusDeliveryCancelService,
        BusDeliveryRenewService,
        BusDoorLeftOpenedResolveService,
        BusNotifyOtaService,
        BusFirmwareUpdateNotifyService,
        BusDeliveryFsmHealthService,
        BusDeviceQueuesHealthService,
        BusDeliveryInboxService,
        BusResidentOutboxService,
        BusDeliveryCreateFailuresService,
        BusNotificationHealthService,
        BusPlatformNotificationService,
        BusServiceSettingsService,
        BusDeviceSystemLogService,
        BusWriteActiveHashService,

        //Ews006
        BusDeliveryService,

        // Ews034
        Bus034CondoService,
        Bus034EnrollTicketService,
        Bus034AppActivationService,
        Bus034AppLoginService,
        Bus034AppUserService,
        Bus034AppComplementService,
        Bus034UnitService,
        Bus034ResidentService,
        Bus034ModulockerService,
        Bus034InstalledParkService,
        Bus034ChatSessionService,
        Bus034AgentService,
        BusAppBffLegacyService,
        BusAppBffCondoService,
        BusAppBffDeliveryService,
        BusAppBffDeviceService,
        BusAppBffAlertService,
        BusAppBffAppVersionService,
        BusSmsService,
        BusAppBffTestSupportService,

        // Ews003
        BusEnrollResidentService,
        BusEnrollSessionLinkService,
        BusResidentTermsAcceptService,
        BusPanelDoorOpenTokenService,
        BusTerminalDoorOpenTokenService,

        // MLSW
        BusMlswEventsService,
        BusMlswRentsService,
        BusMlswModulesService,
        BusMlswKeepaliveService,
        BusMlswArgusFrameService,
        BusMlswIotCallerService,
        BusModemKeepaliveService,
        BusModemTelemetryService,
        BusModemLocalSettingsService,
        BusModemResetPulseService,
        BusModemService,
        BusModemIotCallerService,
        BusModemBrokerEventService,
        BusModemBrokerSessionsService,
        BusBackofficeUsersByProfilesService,
    ]
})
export class MessageBusModule {}