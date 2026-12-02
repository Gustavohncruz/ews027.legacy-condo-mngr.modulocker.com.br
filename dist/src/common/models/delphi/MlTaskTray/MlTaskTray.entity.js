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
exports.MlTaskTray = void 0;
const typeorm_1 = require("typeorm");
let MlTaskTray = class MlTaskTray {
};
exports.MlTaskTray = MlTaskTray;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'int',
        name: 'IDTASKTRAY'
    }),
    __metadata("design:type", Number)
], MlTaskTray.prototype, "idTaskTray", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'TPTASK'
    }),
    __metadata("design:type", Number)
], MlTaskTray.prototype, "tpTask", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'STTASK'
    }),
    __metadata("design:type", Number)
], MlTaskTray.prototype, "stTask", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDUSUARIO'
    }),
    __metadata("design:type", Number)
], MlTaskTray.prototype, "idUsuario", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DTTASK'
    }),
    __metadata("design:type", Date)
], MlTaskTray.prototype, "dtTask", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'OBS',
        length: 100
    }),
    __metadata("design:type", String)
], MlTaskTray.prototype, "obs", void 0);
exports.MlTaskTray = MlTaskTray = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLTASKTRAY'
    })
], MlTaskTray);
//# sourceMappingURL=MlTaskTray.entity.js.map