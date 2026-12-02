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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var TestSupportCodeStore_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestSupportCodeStore = exports.isTestSupportEnabled = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const ioredis_1 = require("@nestjs-modules/ioredis");
const ioredis_2 = require("ioredis");
const isTestSupportEnabled = (config) => config.get('TEST_SUPPORT_ENABLED') === 'true';
exports.isTestSupportEnabled = isTestSupportEnabled;
let TestSupportCodeStore = TestSupportCodeStore_1 = class TestSupportCodeStore {
    constructor(redis, config) {
        this.redis = redis;
        this.config = config;
    }
    async record(phone, code) {
        if (!(0, exports.isTestSupportEnabled)(this.config))
            return;
        const value = { code, issuedAt: new Date().toISOString() };
        await this.redis.set(this.key(phone), JSON.stringify(value), 'EX', TestSupportCodeStore_1.TTL_SECONDS);
    }
    async read(phone) {
        const value = await this.redis.get(this.key(phone));
        return value ? JSON.parse(value) : null;
    }
    key(phone) {
        return `ews027:dev:activation-code:${(phone ?? '').replace(/\D/g, '')}`;
    }
};
exports.TestSupportCodeStore = TestSupportCodeStore;
TestSupportCodeStore.TTL_SECONDS = 15 * 60;
exports.TestSupportCodeStore = TestSupportCodeStore = TestSupportCodeStore_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, ioredis_1.InjectRedis)()),
    __metadata("design:paramtypes", [ioredis_2.default,
        config_1.ConfigService])
], TestSupportCodeStore);
//# sourceMappingURL=test-support-code.store.js.map