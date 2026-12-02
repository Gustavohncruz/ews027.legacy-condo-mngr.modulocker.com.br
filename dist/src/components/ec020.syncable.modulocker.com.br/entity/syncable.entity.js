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
exports.SyncableModel = void 0;
const typeorm_1 = require("typeorm");
const syncable_interface_1 = require("./syncable.interface");
const syncable_1 = require("../syncable");
const filter_entity_1 = require("../../ec018.query-filter.modulocker.com.br/entity/filter.entity");
let SyncableModel = class SyncableModel extends filter_entity_1.SystemBaseEntityFull {
};
exports.SyncableModel = SyncableModel;
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: syncable_interface_1.SyncableState,
        enumName: 'syncable_state_enum',
        default: `'${syncable_interface_1.SyncableState.NotSynched}'`,
    }),
    __metadata("design:type", String)
], SyncableModel.prototype, "synchState", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'smallint',
        nullable: false,
        default: 0,
    }),
    __metadata("design:type", Number)
], SyncableModel.prototype, "attempts", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'timestamptz',
        nullable: false,
        default: 'NOW()',
    }),
    __metadata("design:type", Date)
], SyncableModel.prototype, "nextSynchAttemp", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'uuid',
        nullable: false,
    }),
    __metadata("design:type", String)
], SyncableModel.prototype, "entityId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        nullable: false,
    }),
    __metadata("design:type", String)
], SyncableModel.prototype, "service", void 0);
exports.SyncableModel = SyncableModel = __decorate([
    (0, typeorm_1.Entity)({
        name: syncable_1.SYNCABLE_TABLE_NAME,
    }),
    (0, typeorm_1.Index)(['entityId', 'service'], { unique: true }),
    (0, typeorm_1.Index)(['synchState', 'attempts', 'nextSynchAttemp'])
], SyncableModel);
//# sourceMappingURL=syncable.entity.js.map