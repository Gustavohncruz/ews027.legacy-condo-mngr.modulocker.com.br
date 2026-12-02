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
exports.SynchControllModel = void 0;
const sync_control_interface_1 = require("../sync-control/interface/sync-control.interface");
const typeorm_1 = require("typeorm");
const baseEntity_entity_1 = require("../baseEntity/baseEntity.entity");
class SynchControllModel extends baseEntity_entity_1.SystemBaseEntity {
}
exports.SynchControllModel = SynchControllModel;
__decorate([
    (0, typeorm_1.Column)({
        type: 'timestamptz',
        default: new Date()
    }),
    __metadata("design:type", Date)
], SynchControllModel.prototype, "lastTouch", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'smallint',
        default: 0
    }),
    __metadata("design:type", Number)
], SynchControllModel.prototype, "counter", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: sync_control_interface_1.SyncWorkerState,
        default: sync_control_interface_1.SyncWorkerState.notSynched
    }),
    __metadata("design:type", Number)
], SynchControllModel.prototype, "syncState", void 0);
//# sourceMappingURL=sync-control.entity.js.map