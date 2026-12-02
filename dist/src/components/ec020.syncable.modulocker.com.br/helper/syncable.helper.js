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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncableHelper = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const syncable_legacy_entity_1 = require("../entity/syncable-legacy.entity");
const syncable_interface_1 = require("../entity/syncable.interface");
const database_con_names_1 = require("../../../common/constants/database-con-names");
let SyncableHelper = class SyncableHelper {
    constructor(synchRepo, dataSource) {
        this.synchRepo = synchRepo;
        this.dataSource = dataSource;
    }
    async release(entityId, serviceName) {
        const queryRunner = await this.dataSource.createQueryRunner();
        if (queryRunner === null || queryRunner === undefined)
            throw new Error('Erro ao alocar o queryRunner em releaseDevice');
        try {
            await queryRunner.startTransaction();
            const items = await queryRunner.manager.find(syncable_legacy_entity_1.SyncableLegacyModel, {
                where: {
                    entityId: entityId,
                    synchState: (0, typeorm_2.Not)(syncable_interface_1.SyncableState.Synched),
                    service: serviceName,
                },
            });
            if (items !== null && items.length > 0) {
                for (const item of items) {
                    item.synchState = syncable_interface_1.SyncableState.Synched;
                    await queryRunner.manager.save(item);
                }
            }
            await queryRunner.commitTransaction();
            return true;
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            return false;
        }
        finally {
            await queryRunner.release();
        }
    }
    async creator(entityId, serviceName) {
        const existing = await this.synchRepo.findOne({
            where: {
                entityId: entityId,
                service: serviceName,
                synchState: (0, typeorm_2.Not)(syncable_interface_1.SyncableState.Synched),
            },
        });
        if (existing) {
            existing.attempts = 0;
            existing.nextSynchAttemp = new Date();
            existing.synchState = syncable_interface_1.SyncableState.NotSynched;
            return await this.synchRepo.save(existing);
        }
        const syncable = new syncable_legacy_entity_1.SyncableLegacyModel();
        syncable.entityId = entityId;
        syncable.service = serviceName;
        syncable.attempts = 0;
        syncable.nextSynchAttemp = new Date();
        syncable.synchState = syncable_interface_1.SyncableState.NotSynched;
        return await this.synchRepo.save(syncable);
    }
};
exports.SyncableHelper = SyncableHelper;
exports.SyncableHelper = SyncableHelper = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(syncable_legacy_entity_1.SyncableLegacyModel, database_con_names_1.DatabaseConnection.Legacy)),
    __param(1, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.DataSource])
], SyncableHelper);
//# sourceMappingURL=syncable.helper.js.map