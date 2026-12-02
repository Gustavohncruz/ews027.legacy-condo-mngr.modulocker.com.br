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
var SynchControlService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SynchControlService = void 0;
const ioredis_1 = require("@nestjs-modules/ioredis");
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const redis_semaphore_1 = require("redis-semaphore");
const synch_control_commander_abstract_1 = require("./synch-control-commander.abstract");
const ioredis_2 = require("ioredis");
let SynchControlService = SynchControlService_1 = class SynchControlService {
    constructor(redisClient, commander, tick = 10000) {
        this.redisClient = redisClient;
        this.commander = commander;
        SynchControlService_1.mutex = new redis_semaphore_1.Mutex(redisClient, 'lockingResource', {
            acquireTimeout: SynchControlService_1.semaphoreTimeout,
        });
        SynchControlService_1.tick = tick;
    }
    async notify(modulockers, value) {
        await Promise.all(modulockers.map(async (modulocker) => {
            const result = await this.commander.notify(modulocker, value);
            if (result) {
                await this.commander.updateModulocker(modulocker);
            }
        }));
    }
    async process() {
        const count = await this.commander.count();
        const pages = Math.ceil(count / SynchControlService_1.pageSize);
        for (let i = 0; i < pages; i++) {
            const items = await this.commander.list(SynchControlService_1.pageSize * i, SynchControlService_1.pageSize);
            await Promise.all(items.map(async (item) => {
                this.notify(item.getModulockers(), item.getData);
            }));
        }
    }
    async handleTick() {
        const acquire = await SynchControlService_1.mutex.tryAcquire();
        if (acquire) {
            await this.process();
            await SynchControlService_1.mutex.release();
        }
    }
};
exports.SynchControlService = SynchControlService;
SynchControlService.semaphoreTimeout = 30000;
SynchControlService.pageSize = 25;
__decorate([
    (0, schedule_1.Interval)(SynchControlService.tick),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SynchControlService.prototype, "handleTick", null);
exports.SynchControlService = SynchControlService = SynchControlService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, ioredis_1.InjectRedis)()),
    __metadata("design:paramtypes", [ioredis_2.default,
        synch_control_commander_abstract_1.SynchControlCommander, Number])
], SynchControlService);
//# sourceMappingURL=synch-control.abstract.js.map