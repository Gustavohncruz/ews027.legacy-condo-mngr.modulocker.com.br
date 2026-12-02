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
exports.MlTransacao = void 0;
const typeorm_1 = require("typeorm");
let MlTransacao = class MlTransacao {
};
exports.MlTransacao = MlTransacao;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'int',
        name: 'IDTRANSACAO'
    }),
    __metadata("design:type", Number)
], MlTransacao.prototype, "idTransacao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDUSUARIOSOURCE',
        nullable: true
    }),
    __metadata("design:type", Number)
], MlTransacao.prototype, "idUsuarioSource", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDUSUARIODEST',
        nullable: true
    }),
    __metadata("design:type", Number)
], MlTransacao.prototype, "idUsuarioDest", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DHTRANSACAO',
        nullable: true
    }),
    __metadata("design:type", Date)
], MlTransacao.prototype, "dhTransacao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'TPTRANSACAO',
        nullable: true
    }),
    __metadata("design:type", Number)
], MlTransacao.prototype, "tpTransacao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'FORMAENVIO',
        nullable: true,
        default: 0
    }),
    __metadata("design:type", Number)
], MlTransacao.prototype, "formaEnvio", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'FORMARETIRADA',
        nullable: true,
        default: 0
    }),
    __metadata("design:type", Number)
], MlTransacao.prototype, "formaRetirada", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'ORIGEM',
        nullable: true,
        default: 0
    }),
    __metadata("design:type", Number)
], MlTransacao.prototype, "origem", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'STTRANSACAO',
        nullable: true,
        default: 0
    }),
    __metadata("design:type", Number)
], MlTransacao.prototype, "stTransacao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        length: 50,
        name: 'PSW',
        nullable: true
    }),
    __metadata("design:type", String)
], MlTransacao.prototype, "psw", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DHCOMM',
        nullable: true
    }),
    __metadata("design:type", Date)
], MlTransacao.prototype, "dhComm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        length: 50,
        name: 'COMPROVANTE',
        nullable: true
    }),
    __metadata("design:type", String)
], MlTransacao.prototype, "comprovante", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DTSTTRANSACAO',
        nullable: true
    }),
    __metadata("design:type", Date)
], MlTransacao.prototype, "dtStTransacao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'uniqueidentifier',
        name: 'UUIDTRANSACAO',
        nullable: true
    }),
    __metadata("design:type", String)
], MlTransacao.prototype, "uuidTransacao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'ENTREGADOR',
        nullable: true
    }),
    __metadata("design:type", Number)
], MlTransacao.prototype, "entregador", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'DELIVERYMODE',
        nullable: true
    }),
    __metadata("design:type", Number)
], MlTransacao.prototype, "deliveryMode", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'FLGNOTIF',
        nullable: true,
        default: 0
    }),
    __metadata("design:type", Number)
], MlTransacao.prototype, "flgNotif", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DHVALIDITY',
        nullable: true,
        default: 0
    }),
    __metadata("design:type", Date)
], MlTransacao.prototype, "dhValidity", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'OBS',
        length: 30,
        nullable: true
    }),
    __metadata("design:type", String)
], MlTransacao.prototype, "obs", void 0);
exports.MlTransacao = MlTransacao = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLTRANSACAO'
    })
], MlTransacao);
//# sourceMappingURL=MlTransacao.entity.js.map