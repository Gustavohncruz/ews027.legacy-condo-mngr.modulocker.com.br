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
exports.MlLogTransacao = void 0;
const typeorm_1 = require("typeorm");
let MlLogTransacao = class MlLogTransacao {
    serialize() {
        return this;
    }
};
exports.MlLogTransacao = MlLogTransacao;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'int',
        name: 'IDLOGTRANSACAO'
    }),
    __metadata("design:type", Number)
], MlLogTransacao.prototype, "idLogTransacao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDSTTRANSACAO',
        nullable: true
    }),
    __metadata("design:type", Number)
], MlLogTransacao.prototype, "idStTransacao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDTRANSACAO',
        nullable: true
    }),
    __metadata("design:type", Number)
], MlLogTransacao.prototype, "idTransacao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DHLOGTRANSACAO',
        nullable: true
    }),
    __metadata("design:type", Date)
], MlLogTransacao.prototype, "dhLogTransacao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        length: 300,
        name: 'OBS',
        nullable: true
    }),
    __metadata("design:type", String)
], MlLogTransacao.prototype, "obs", void 0);
exports.MlLogTransacao = MlLogTransacao = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLLOGTRANSACAO'
    })
], MlLogTransacao);
//# sourceMappingURL=MlLogTransacao.entity.js.map