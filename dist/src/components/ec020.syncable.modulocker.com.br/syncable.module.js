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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncableServiceModule = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const config_1 = require("@nestjs/config");
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const typeorm_1 = require("@nestjs/typeorm");
const syncable_1 = require("./syncable");
const syncable_cron_1 = require("./cron/syncable.cron");
const syncable_lock_1 = require("./service/syncable.lock");
const syncable_service_1 = require("./service/syncable.service");
const syncable_processor_1 = require("./service/syncable.processor");
const syncable_helper_1 = require("./helper/syncable.helper");
const syncable_dispatcher_provider_1 = require("./provider/syncable-dispatcher.provider");
const syncable_discovery_service_1 = require("./provider/syncable-discovery.service");
const syncable_config_1 = require("./config/syncable.config");
const advisory_lock_service_1 = require("./service/advisory-lock.service");
const syncable_entity_subscriber_1 = require("./subscriber/syncable-entity.subscriber");
const syncable_legacy_entity_1 = require("./entity/syncable-legacy.entity");
const syncable_attempt_error_legacy_entity_1 = require("./entity/syncable-attempt-error-legacy.entity");
const database_con_names_1 = require("../../common/constants/database-con-names");
const memory_storage_module_1 = require("../../common/providers/memStorage/memory-storage.module");
let SyncableServiceModule = class SyncableServiceModule {
    constructor(dispatcher, discovery) {
        this.dispatcher = dispatcher;
        this.discovery = discovery;
    }
    static enroll(name, provider) {
        syncable_dispatcher_provider_1.SyncableDispatcher.enroll(name, provider);
    }
};
exports.SyncableServiceModule = SyncableServiceModule;
exports.SyncableServiceModule = SyncableServiceModule = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({
        imports: [
            core_1.DiscoveryModule,
            config_1.ConfigModule,
            memory_storage_module_1.MemStorageModule,
            bullmq_1.BullModule.forRootAsync({
                imports: [config_1.ConfigModule],
                useFactory: (configService) => {
                    const redisUrl = configService.get('REDIS_URL');
                    let connection;
                    if (redisUrl) {
                        try {
                            const url = new URL(redisUrl);
                            connection = {
                                host: url.hostname,
                                port: parseInt(url.port, 10) || 6379,
                                password: url.password || undefined,
                                db: parseInt(url.pathname.slice(1), 10) || 0,
                            };
                        }
                        catch {
                            connection = {
                                host: configService.get('REDIS_HOST') || 'localhost',
                                port: configService.get('REDIS_PORT') || 6379,
                                password: configService.get('REDIS_PASSWORD'),
                                db: configService.get('REDIS_DB') || 0,
                            };
                        }
                    }
                    else {
                        connection = {
                            host: configService.get('REDIS_HOST') || 'localhost',
                            port: configService.get('REDIS_PORT') || 6379,
                            password: configService.get('REDIS_PASSWORD'),
                            db: configService.get('REDIS_DB') || 0,
                        };
                    }
                    return {
                        connection,
                        defaultJobOptions: {
                            attempts: 3,
                            backoff: {
                                type: 'fixed',
                                delay: 120000,
                            },
                            removeOnComplete: 5,
                            removeOnFail: 5,
                        },
                    };
                },
                inject: [config_1.ConfigService],
            }),
            typeorm_1.TypeOrmModule.forFeature([syncable_legacy_entity_1.SyncableLegacyModel, syncable_attempt_error_legacy_entity_1.SyncableAttemptErrorLegacyModel], database_con_names_1.DatabaseConnection.Legacy),
            bullmq_1.BullModule.registerQueue({
                name: syncable_1.SYNCABLE_RUNNER_QUEUE,
            }),
        ],
        providers: [
            syncable_config_1.SyncableConfig,
            syncable_dispatcher_provider_1.SyncableDispatcher,
            syncable_discovery_service_1.SyncableDiscoveryService,
            syncable_service_1.SyncableQueueService,
            syncable_cron_1.SyncableCron,
            syncable_lock_1.SyncableLock,
            syncable_processor_1.SyncableProcessor,
            syncable_helper_1.SyncableHelper,
            advisory_lock_service_1.AdvisoryLockService,
            syncable_entity_subscriber_1.SyncableEntitySubscriber,
        ],
        exports: [
            syncable_config_1.SyncableConfig,
            syncable_service_1.SyncableQueueService,
            syncable_lock_1.SyncableLock,
            syncable_processor_1.SyncableProcessor,
            syncable_helper_1.SyncableHelper,
            advisory_lock_service_1.AdvisoryLockService,
            syncable_entity_subscriber_1.SyncableEntitySubscriber,
        ],
    }),
    __metadata("design:paramtypes", [syncable_dispatcher_provider_1.SyncableDispatcher,
        syncable_discovery_service_1.SyncableDiscoveryService])
], SyncableServiceModule);
//# sourceMappingURL=syncable.module.js.map