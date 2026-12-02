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
var SyncableDiscoveryService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncableDiscoveryService = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const syncable_provider_decorator_1 = require("../decorator/syncable-provider.decorator");
const syncable_dispatcher_provider_1 = require("./syncable-dispatcher.provider");
let SyncableDiscoveryService = SyncableDiscoveryService_1 = class SyncableDiscoveryService {
    constructor(discoveryService, reflector) {
        this.discoveryService = discoveryService;
        this.reflector = reflector;
        this.logger = new common_1.Logger(SyncableDiscoveryService_1.name);
    }
    onModuleInit() {
        this.discoverProviders();
    }
    discoverProviders() {
        const providers = this.discoveryService.getProviders();
        for (const wrapper of providers) {
            const { instance, metatype } = wrapper;
            if (!instance || !metatype) {
                continue;
            }
            const metadata = this.reflector.get(syncable_provider_decorator_1.SYNCABLE_PROVIDER_METADATA, metatype);
            if (metadata) {
                const provider = instance;
                if (typeof provider.execute === 'function') {
                    syncable_dispatcher_provider_1.SyncableDispatcher.enroll(metadata.name, provider, metadata);
                    this.logger.log(`Syncable provider registrado: ${metadata.name} (maxConcurrency: ${metadata.maxConcurrency ?? 'ilimitado'}, nextTouchMinutes: ${metadata.nextTouchMinutes ?? 'padrão'})`);
                }
                else {
                    this.logger.warn(`Provider ${metatype.name} tem @SyncableProvider mas não implementa ISyncableProvider.execute()`);
                }
            }
        }
    }
};
exports.SyncableDiscoveryService = SyncableDiscoveryService;
exports.SyncableDiscoveryService = SyncableDiscoveryService = SyncableDiscoveryService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.DiscoveryService,
        core_1.Reflector])
], SyncableDiscoveryService);
//# sourceMappingURL=syncable-discovery.service.js.map