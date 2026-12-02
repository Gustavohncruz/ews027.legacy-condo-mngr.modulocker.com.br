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
exports.MlLocacao = void 0;
const typeorm_1 = require("typeorm");
let MlLocacao = class MlLocacao {
};
exports.MlLocacao = MlLocacao;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'int',
        name: 'IDLOCACAO'
    }),
    __metadata("design:type", Number)
], MlLocacao.prototype, "idLocacao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDTRANSACAO'
    }),
    __metadata("design:type", Number)
], MlLocacao.prototype, "idTransacao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDBOX'
    }),
    __metadata("design:type", Number)
], MlLocacao.prototype, "idBox", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DHINICIO',
        nullable: true
    }),
    __metadata("design:type", Date)
], MlLocacao.prototype, "dhInicio", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DHFIM',
        nullable: true
    }),
    __metadata("design:type", Date)
], MlLocacao.prototype, "dhFim", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        length: 500,
        name: 'QRCODE',
        nullable: true
    }),
    __metadata("design:type", String)
], MlLocacao.prototype, "qrCode", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDMCM',
        nullable: true
    }),
    __metadata("design:type", Number)
], MlLocacao.prototype, "idMcm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DHINICIOCOMM',
        nullable: true
    }),
    __metadata("design:type", Date)
], MlLocacao.prototype, "dhInicioComm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DHFIMCOMM',
        nullable: true
    }),
    __metadata("design:type", Date)
], MlLocacao.prototype, "dhFimComm", void 0);
exports.MlLocacao = MlLocacao = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLLOCACAO'
    })
], MlLocacao);
//# sourceMappingURL=MlLocacao.entity.js.map