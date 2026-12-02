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
var SyncableEntitySubscriber_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncableEntitySubscriber = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const database_con_names_1 = require("../../../common/constants/database-con-names");
const typeorm_2 = require("typeorm");
const syncable_helper_1 = require("../helper/syncable.helper");
const syncable_provider_decorator_1 = require("../decorator/syncable-provider.decorator");
let SyncableEntitySubscriber = SyncableEntitySubscriber_1 = class SyncableEntitySubscriber {
    constructor(dataSource, syncableHelper) {
        this.dataSource = dataSource;
        this.syncableHelper = syncableHelper;
        this.logger = new common_1.Logger(SyncableEntitySubscriber_1.name);
        dataSource.subscribers.push(this);
        this.logger.log(`SyncableEntitySubscriber registrado - monitorando ${syncable_provider_decorator_1.SYNCABLE_ENTITY_BINDINGS.size} entidade(s)`);
    }
    hasBindings(entityClass) {
        return syncable_provider_decorator_1.SYNCABLE_ENTITY_BINDINGS.has(entityClass);
    }
    async processEvent(eventType, entityClass, entity) {
        const bindings = syncable_provider_decorator_1.SYNCABLE_ENTITY_BINDINGS.get(entityClass);
        if (!bindings || bindings.length === 0) {
            return;
        }
        for (const { serviceName, config } of bindings) {
            if (!config.events?.includes(eventType)) {
                continue;
            }
            const idField = config.idField || 'id';
            const entityId = entity[idField];
            if (!entityId) {
                this.logger.warn(`Campo ${idField} não encontrado na entidade ${entityClass.name} para o serviço ${serviceName}`);
                continue;
            }
            try {
                await this.syncableHelper.creator(entityId, serviceName);
                this.logger.debug(`Syncable criado: ${serviceName} para ${entityClass.name} (${entityId}) [${eventType}]`);
            }
            catch (error) {
                this.logger.error(`Erro ao criar syncable ${serviceName} para ${entityClass.name}: ${error.message}`);
            }
        }
    }
    async afterInsert(event) {
        if (!event.entity)
            return;
        const entityClass = event.metadata.target;
        if (!this.hasBindings(entityClass))
            return;
        await this.processEvent('onCreate', entityClass, event.entity);
    }
    async afterUpdate(event) {
        if (!event.entity)
            return;
        const entityClass = event.metadata.target;
        if (!this.hasBindings(entityClass))
            return;
        await this.processEvent('onUpdate', entityClass, event.entity);
    }
    async afterRemove(event) {
        if (!event.entity)
            return;
        const entityClass = event.metadata.target;
        if (!this.hasBindings(entityClass))
            return;
        await this.processEvent('onDelete', entityClass, event.entity);
    }
};
exports.SyncableEntitySubscriber = SyncableEntitySubscriber;
exports.SyncableEntitySubscriber = SyncableEntitySubscriber = SyncableEntitySubscriber_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        syncable_helper_1.SyncableHelper])
], SyncableEntitySubscriber);
//# sourceMappingURL=syncable-entity.subscriber.js.map