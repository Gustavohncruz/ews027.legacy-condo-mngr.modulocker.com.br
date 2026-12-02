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
exports.SyncableAttemptErrorLegacyModel = void 0;
const typeorm_1 = require("typeorm");
const syncable_1 = require("../syncable");
const filter_legacy_entity_1 = require("../../ec018.query-filter.modulocker.com.br/entity/filter-legacy.entity");
const syncable_legacy_entity_1 = require("./syncable-legacy.entity");
let SyncableAttemptErrorLegacyModel = class SyncableAttemptErrorLegacyModel extends filter_legacy_entity_1.SystemBaseEntityLegacyFull {
};
exports.SyncableAttemptErrorLegacyModel = SyncableAttemptErrorLegacyModel;
__decorate([
    (0, typeorm_1.Column)({
        type: 'uniqueidentifier',
        nullable: false,
    }),
    __metadata("design:type", String)
], SyncableAttemptErrorLegacyModel.prototype, "syncableId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'smallint',
        nullable: false,
    }),
    __metadata("design:type", Number)
], SyncableAttemptErrorLegacyModel.prototype, "attempt", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        nullable: false,
    }),
    __metadata("design:type", String)
], SyncableAttemptErrorLegacyModel.prototype, "service", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'uniqueidentifier',
        nullable: false,
    }),
    __metadata("design:type", String)
], SyncableAttemptErrorLegacyModel.prototype, "entityId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'nvarchar',
        length: 'MAX',
        nullable: true,
    }),
    __metadata("design:type", String)
], SyncableAttemptErrorLegacyModel.prototype, "errorMessage", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'simple-json',
        nullable: true,
    }),
    __metadata("design:type", Object)
], SyncableAttemptErrorLegacyModel.prototype, "entitySnapshot", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetimeoffset',
        nullable: false,
        default: () => 'CURRENT_TIMESTAMP',
    }),
    __metadata("design:type", Date)
], SyncableAttemptErrorLegacyModel.prototype, "executedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        nullable: true,
    }),
    __metadata("design:type", Number)
], SyncableAttemptErrorLegacyModel.prototype, "durationMs", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => syncable_legacy_entity_1.SyncableLegacyModel, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'syncableId', referencedColumnName: 'id' }),
    __metadata("design:type", syncable_legacy_entity_1.SyncableLegacyModel)
], SyncableAttemptErrorLegacyModel.prototype, "syncable", void 0);
exports.SyncableAttemptErrorLegacyModel = SyncableAttemptErrorLegacyModel = __decorate([
    (0, typeorm_1.Entity)({
        name: syncable_1.SYNCABLE_ATTEMPT_ERRORS_TABLE_NAME,
    }),
    (0, typeorm_1.Index)(['syncableId']),
    (0, typeorm_1.Index)(['service', 'entityId'])
], SyncableAttemptErrorLegacyModel);
//# sourceMappingURL=syncable-attempt-error-legacy.entity.js.map