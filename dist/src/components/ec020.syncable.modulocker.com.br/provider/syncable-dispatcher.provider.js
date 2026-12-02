"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var SyncableDispatcher_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncableDispatcher = void 0;
const common_1 = require("@nestjs/common");
let SyncableDispatcher = SyncableDispatcher_1 = class SyncableDispatcher {
    static enroll(name, provider, options) {
        if (SyncableDispatcher_1.providers.has(name)) {
            SyncableDispatcher_1.logger.warn(`Provider '${name}' já registrado, substituindo...`);
        }
        SyncableDispatcher_1.providers.set(name, provider);
        if (options) {
            SyncableDispatcher_1.providerOptions.set(name, options);
        }
    }
    static getProviderOptions(name) {
        return SyncableDispatcher_1.providerOptions.get(name);
    }
    normalizeResult(raw) {
        if (typeof raw === 'boolean') {
            return { success: raw };
        }
        return raw;
    }
    async execute(entity) {
        SyncableDispatcher_1.logger.log(`[Dispatcher] Buscando provider para: ${entity.service}`);
        SyncableDispatcher_1.logger.log(`[Dispatcher] Providers registrados: ${Array.from(SyncableDispatcher_1.providers.keys()).join(', ')}`);
        const provider = SyncableDispatcher_1.providers.get(entity.service);
        if (!provider) {
            SyncableDispatcher_1.logger.warn(`[Dispatcher] Provider não encontrado: ${entity.service}`);
            return { success: false, errorMessage: `Provider não encontrado: ${entity.service}` };
        }
        SyncableDispatcher_1.logger.log(`[Dispatcher] Executando provider: ${entity.service}`);
        try {
            const raw = await provider.execute(entity);
            const result = this.normalizeResult(raw);
            SyncableDispatcher_1.logger.log(`[Dispatcher] Provider ${entity.service} retornou: ${result.success}`);
            return result;
        }
        catch (error) {
            SyncableDispatcher_1.logger.error(`[Dispatcher] Erro ao executar provider ${entity.service}: ${error.message}`, error.stack);
            throw error;
        }
    }
    async executeOnExhausted(entity) {
        const provider = SyncableDispatcher_1.providers.get(entity.service);
        if (provider?.onExhausted) {
            try {
                await provider.onExhausted(entity);
            }
            catch (error) {
                SyncableDispatcher_1.logger.error(`[Dispatcher] Erro ao executar onExhausted para ${entity.service}: ${error.message}`, error.stack);
            }
        }
    }
    static getRegisteredProviders() {
        return Array.from(SyncableDispatcher_1.providers.keys());
    }
};
exports.SyncableDispatcher = SyncableDispatcher;
SyncableDispatcher.providers = new Map();
SyncableDispatcher.providerOptions = new Map();
SyncableDispatcher.logger = new common_1.Logger(SyncableDispatcher_1.name);
exports.SyncableDispatcher = SyncableDispatcher = SyncableDispatcher_1 = __decorate([
    (0, common_1.Injectable)()
], SyncableDispatcher);
//# sourceMappingURL=syncable-dispatcher.provider.js.map