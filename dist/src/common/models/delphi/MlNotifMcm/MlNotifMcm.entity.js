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
exports.MlNotifMcm = void 0;
const typeorm_1 = require("typeorm");
const MlBox_entity_1 = require("../MlBox/MlBox.entity");
const Modulocker_entity_1 = require("../MlMcm/Modulocker.entity");
let MlNotifMcm = class MlNotifMcm {
};
exports.MlNotifMcm = MlNotifMcm;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'int',
        name: 'IDNOTIFMCM'
    }),
    __metadata("design:type", Number)
], MlNotifMcm.prototype, "idNotifMcm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DTNOTIF',
        nullable: true
    }),
    __metadata("design:type", Date)
], MlNotifMcm.prototype, "dtNotif", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'TPNOTIF',
        nullable: true
    }),
    __metadata("design:type", Number)
], MlNotifMcm.prototype, "tpNotif", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'TGNOTIF',
        nullable: true
    }),
    __metadata("design:type", Number)
], MlNotifMcm.prototype, "tgNotif", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'CDNOTIF',
        nullable: true
    }),
    __metadata("design:type", Number)
], MlNotifMcm.prototype, "cdNotif", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        length: 300,
        name: 'MSG',
        nullable: true
    }),
    __metadata("design:type", String)
], MlNotifMcm.prototype, "msg", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DTCOMM',
        nullable: true
    }),
    __metadata("design:type", Date)
], MlNotifMcm.prototype, "dtComm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'ARGNOTIF',
        nullable: true
    }),
    __metadata("design:type", Number)
], MlNotifMcm.prototype, "argNotif", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'OBJ',
        nullable: true
    }),
    __metadata("design:type", String)
], MlNotifMcm.prototype, "obj", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => MlBox_entity_1.MlBox, (box) => box.idBox),
    (0, typeorm_1.JoinColumn)({ name: 'IDBOX' }),
    __metadata("design:type", MlBox_entity_1.MlBox)
], MlNotifMcm.prototype, "box", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Modulocker_entity_1.Modulocker, (mcm) => mcm.idMcm),
    (0, typeorm_1.JoinColumn)({ name: 'IDMCM' }),
    __metadata("design:type", Modulocker_entity_1.Modulocker)
], MlNotifMcm.prototype, "mcm", void 0);
exports.MlNotifMcm = MlNotifMcm = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLNOTIFMCM'
    })
], MlNotifMcm);
//# sourceMappingURL=MlNotifMcm.entity.js.map