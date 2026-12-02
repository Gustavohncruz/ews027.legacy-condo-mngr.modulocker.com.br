"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProvidersModule = void 0;
const common_1 = require("@nestjs/common");
const memory_storage_module_1 = require("./memStorage/memory-storage.module");
const message_bus_module_1 = require("./message-bus/message-bus.module");
const database_module_1 = require("./database/database.module");
const redis_lock_module_1 = require("./redis-lock/redis-lock.module");
let ProvidersModule = class ProvidersModule {
};
exports.ProvidersModule = ProvidersModule;
exports.ProvidersModule = ProvidersModule = __decorate([
    (0, common_1.Module)({
        imports: [
            memory_storage_module_1.MemStorageModule,
            message_bus_module_1.GoLevelUpMessageBusModule,
            database_module_1.DatabaseModule,
            redis_lock_module_1.RedisLockModule
        ]
    })
], ProvidersModule);
//# sourceMappingURL=providers.module.js.map