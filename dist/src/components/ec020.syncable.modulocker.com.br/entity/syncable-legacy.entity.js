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
exports.SyncableLegacyModel = void 0;
const typeorm_1 = require("typeorm");
const syncable_interface_1 = require("./syncable.interface");
const syncable_1 = require("../syncable");
const filter_legacy_entity_1 = require("../../ec018.query-filter.modulocker.com.br/entity/filter-legacy.entity");
let SyncableLegacyModel = class SyncableLegacyModel extends filter_legacy_entity_1.SystemBaseEntityLegacyFull {
};
exports.SyncableLegacyModel = SyncableLegacyModel;
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        length: 20,
        default: syncable_interface_1.SyncableState.NotSynched,
    }),
    __metadata("design:type", String)
], SyncableLegacyModel.prototype, "synchState", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'smallint',
        nullable: false,
        default: 0,
    }),
    __metadata("design:type", Number)
], SyncableLegacyModel.prototype, "attempts", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetimeoffset',
        nullable: false,
        default: () => 'SYSDATETIMEOFFSET()',
    }),
    __metadata("design:type", Date)
], SyncableLegacyModel.prototype, "nextSynchAttemp", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'uniqueidentifier',
        nullable: false,
    }),
    __metadata("design:type", String)
], SyncableLegacyModel.prototype, "entityId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        length: 255,
        nullable: false,
    }),
    __metadata("design:type", String)
], SyncableLegacyModel.prototype, "service", void 0);
exports.SyncableLegacyModel = SyncableLegacyModel = __decorate([
    (0, typeorm_1.Entity)({
        name: syncable_1.SYNCABLE_TABLE_NAME,
    }),
    (0, typeorm_1.Index)('UQ_Filtered_Syncable_Pending', ['entityId', 'service'], {
        unique: true,
        where: "synchState IN ('NotSynched', 'RunningSynch', 'ScheduledToRetry')"
    }),
    (0, typeorm_1.Index)('IDX_tbl_900_syncable_dispatch', ['synchState', 'attempts', 'nextSynchAttemp'])
], SyncableLegacyModel);
//# sourceMappingURL=syncable-legacy.entity.js.map