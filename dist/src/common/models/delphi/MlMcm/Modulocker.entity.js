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
exports.Modulocker = void 0;
const typeorm_1 = require("typeorm");
let Modulocker = class Modulocker {
};
exports.Modulocker = Modulocker;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'int',
        name: 'IDMCM'
    }),
    __metadata("design:type", Number)
], Modulocker.prototype, "idMcm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDENDERECO'
    }),
    __metadata("design:type", Number)
], Modulocker.prototype, "idEndereco", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'SNMCM'
    }),
    __metadata("design:type", String)
], Modulocker.prototype, "snMcm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DHINSTALACAO'
    }),
    __metadata("design:type", Date)
], Modulocker.prototype, "dhInstalacao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DHATIVACAO'
    }),
    __metadata("design:type", Date)
], Modulocker.prototype, "dhAtivacao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DHDESINSTALACAO'
    }),
    __metadata("design:type", Date)
], Modulocker.prototype, "dhDesinstalacao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'DSMCM'
    }),
    __metadata("design:type", String)
], Modulocker.prototype, "dsMcm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'CONNID'
    }),
    __metadata("design:type", String)
], Modulocker.prototype, "connId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'IP'
    }),
    __metadata("design:type", String)
], Modulocker.prototype, "ip", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDINSTALL'
    }),
    __metadata("design:type", Number)
], Modulocker.prototype, "idInstall", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'STMCM'
    }),
    __metadata("design:type", Number)
], Modulocker.prototype, "stMcm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'CAHTAVALIDITYMIN'
    }),
    __metadata("design:type", Number)
], Modulocker.prototype, "cahtaValidityMin", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'UUIDMCM'
    }),
    __metadata("design:type", String)
], Modulocker.prototype, "uuidMcm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'APROVACAOAUTOMATICA'
    }),
    __metadata("design:type", Number)
], Modulocker.prototype, "aprovacaoAutomatica", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'ISBROKER_MODULOCKER'
    }),
    __metadata("design:type", Number)
], Modulocker.prototype, "isBrokerModulocker", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'FLBLOCKCADEIRANTE'
    }),
    __metadata("design:type", Number)
], Modulocker.prototype, "flBlockCadeirante", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'PROTOBUFFER'
    }),
    __metadata("design:type", Number)
], Modulocker.prototype, "protoBuffer", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'MANAGEMENTNODEJS'
    }),
    __metadata("design:type", Number)
], Modulocker.prototype, "managementnodejs", void 0);
exports.Modulocker = Modulocker = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLMCM'
    })
], Modulocker);
//# sourceMappingURL=Modulocker.entity.js.map