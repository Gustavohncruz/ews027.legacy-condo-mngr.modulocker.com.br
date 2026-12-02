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
exports.SyncableAttemptErrorModel = void 0;
const typeorm_1 = require("typeorm");
const syncable_1 = require("../syncable");
const filter_entity_1 = require("../../ec018.query-filter.modulocker.com.br/entity/filter.entity");
const syncable_entity_1 = require("./syncable.entity");
let SyncableAttemptErrorModel = class SyncableAttemptErrorModel extends filter_entity_1.SystemBaseEntityFull {
};
exports.SyncableAttemptErrorModel = SyncableAttemptErrorModel;
__decorate([
    (0, typeorm_1.Column)({
        type: 'uuid',
        nullable: false,
    }),
    __metadata("design:type", String)
], SyncableAttemptErrorModel.prototype, "syncableId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'smallint',
        nullable: false,
    }),
    __metadata("design:type", Number)
], SyncableAttemptErrorModel.prototype, "attempt", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        nullable: false,
    }),
    __metadata("design:type", String)
], SyncableAttemptErrorModel.prototype, "service", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'uuid',
        nullable: false,
    }),
    __metadata("design:type", String)
], SyncableAttemptErrorModel.prototype, "entityId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'text',
        nullable: true,
    }),
    __metadata("design:type", String)
], SyncableAttemptErrorModel.prototype, "errorMessage", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'jsonb',
        nullable: true,
    }),
    __metadata("design:type", Object)
], SyncableAttemptErrorModel.prototype, "entitySnapshot", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'timestamptz',
        nullable: false,
        default: () => 'now()',
    }),
    __metadata("design:type", Date)
], SyncableAttemptErrorModel.prototype, "executedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        nullable: true,
    }),
    __metadata("design:type", Number)
], SyncableAttemptErrorModel.prototype, "durationMs", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => syncable_entity_1.SyncableModel, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'syncableId', referencedColumnName: 'id' }),
    __metadata("design:type", syncable_entity_1.SyncableModel)
], SyncableAttemptErrorModel.prototype, "syncable", void 0);
exports.SyncableAttemptErrorModel = SyncableAttemptErrorModel = __decorate([
    (0, typeorm_1.Entity)({
        name: syncable_1.SYNCABLE_ATTEMPT_ERRORS_TABLE_NAME,
    }),
    (0, typeorm_1.Index)(['syncableId']),
    (0, typeorm_1.Index)(['service', 'entityId'])
], SyncableAttemptErrorModel);
//# sourceMappingURL=syncable-attempt-error.entity.js.map