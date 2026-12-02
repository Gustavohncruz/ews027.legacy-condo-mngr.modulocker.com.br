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
exports.MlIntegrador = void 0;
const typeorm_1 = require("typeorm");
let MlIntegrador = class MlIntegrador {
    serialize() {
        return this;
    }
};
exports.MlIntegrador = MlIntegrador;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'bigint',
        name: 'IDINTEGRADOR'
    }),
    __metadata("design:type", Number)
], MlIntegrador.prototype, "idIntegrador", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'NMINTEGRADOR'
    }),
    __metadata("design:type", String)
], MlIntegrador.prototype, "nmIntegrador", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'TELEFONE'
    }),
    __metadata("design:type", String)
], MlIntegrador.prototype, "telefone", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'EMAIL'
    }),
    __metadata("design:type", String)
], MlIntegrador.prototype, "email", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'CONTATO'
    }),
    __metadata("design:type", String)
], MlIntegrador.prototype, "contato", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'OBS'
    }),
    __metadata("design:type", String)
], MlIntegrador.prototype, "obs", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'UUIDINTEGRADOR'
    }),
    __metadata("design:type", String)
], MlIntegrador.prototype, "uuIdIntegrador", void 0);
exports.MlIntegrador = MlIntegrador = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLINTEGRADOR'
    })
], MlIntegrador);
//# sourceMappingURL=MlIntegrador.entity.js.map