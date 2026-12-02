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
exports.MlStTransacao = void 0;
const typeorm_1 = require("typeorm");
let MlStTransacao = class MlStTransacao {
    serialize() {
        return this;
    }
};
exports.MlStTransacao = MlStTransacao;
__decorate([
    (0, typeorm_1.PrimaryColumn)({
        type: 'int',
        name: 'IDSTTRANSACAO'
    }),
    __metadata("design:type", Number)
], MlStTransacao.prototype, "idStTransacao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'NOME',
        nullable: true
    }),
    __metadata("design:type", String)
], MlStTransacao.prototype, "nome", void 0);
exports.MlStTransacao = MlStTransacao = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLSTTRANSACAO'
    })
], MlStTransacao);
//# sourceMappingURL=MlStTransacao.entity.js.map