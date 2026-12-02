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
var AdvisoryLockService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdvisoryLockService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../common/constants/database-con-names");
let AdvisoryLockService = AdvisoryLockService_1 = class AdvisoryLockService {
    constructor(dataSource) {
        this.dataSource = dataSource;
        this.activeLocks = new Map();
        this.logger = new common_1.Logger(AdvisoryLockService_1.name);
    }
    async onModuleDestroy() {
        for (const [semaphoreId] of this.activeLocks) {
            await this.unlock(semaphoreId);
        }
    }
    getSemaphoreId(entityId, service) {
        const combined = `${entityId}:${service}`;
        let hash = 0;
        for (let i = 0; i < combined.length; i++) {
            const char = combined.charCodeAt(i);
            hash = (hash << 5) - hash + char;
            hash = hash & hash;
        }
        return Math.abs(hash);
    }
    async tryLock(semaphoreId, timeoutMs = 15000) {
        if (this.activeLocks.has(semaphoreId)) {
            this.logger.warn(`Lock ${semaphoreId} já está ativo nesta instância`);
            return false;
        }
        const queryRunner = this.dataSource.createQueryRunner();
        const resourceName = `syncable_lock_${semaphoreId}`;
        try {
            await queryRunner.connect();
            const result = await queryRunner.query(`DECLARE @result INT;
                 EXEC @result = sp_getapplock
                    @Resource = '${resourceName}',
                    @LockMode = 'Exclusive',
                    @LockOwner = 'Session',
                    @LockTimeout = ${timeoutMs};
                 SELECT @result AS lockResult;`);
            const lockResult = result[0]?.lockResult;
            if (lockResult >= 0) {
                this.activeLocks.set(semaphoreId, {
                    queryRunner,
                    semaphoreId,
                    resourceName,
                    acquiredAt: new Date(),
                });
                return true;
            }
            await queryRunner.release();
            return false;
        }
        catch (error) {
            this.logger.error(`Erro ao adquirir lock ${semaphoreId}: ${error.message}`);
            await queryRunner.release();
            return false;
        }
    }
    async unlock(semaphoreId) {
        const handle = this.activeLocks.get(semaphoreId);
        if (!handle) {
            this.logger.warn(`Tentativa de liberar lock inexistente: ${semaphoreId}`);
            return;
        }
        try {
            await handle.queryRunner.query(`EXEC sp_releaseapplock
                    @Resource = '${handle.resourceName}',
                    @LockOwner = 'Session';`);
        }
        catch (error) {
            this.logger.warn(`Erro ao liberar lock ${semaphoreId}: ${error.message}`);
        }
        finally {
            await handle.queryRunner.release();
            this.activeLocks.delete(semaphoreId);
        }
    }
    isLocked(semaphoreId) {
        return this.activeLocks.has(semaphoreId);
    }
    async withLock(semaphoreId, fn, timeoutMs = 15000) {
        const acquired = await this.tryLock(semaphoreId, timeoutMs);
        if (!acquired) {
            return null;
        }
        try {
            return await fn();
        }
        finally {
            await this.unlock(semaphoreId);
        }
    }
};
exports.AdvisoryLockService = AdvisoryLockService;
exports.AdvisoryLockService = AdvisoryLockService = AdvisoryLockService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], AdvisoryLockService);
//# sourceMappingURL=advisory-lock.service.js.map