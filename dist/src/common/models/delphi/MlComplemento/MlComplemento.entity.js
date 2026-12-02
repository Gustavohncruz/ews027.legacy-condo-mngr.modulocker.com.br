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
exports.MlComplemento = void 0;
const typeorm_1 = require("typeorm");
const MlEndereco_entity_1 = require("../MlEndereco/MlEndereco.entity");
const MlTipoComplemento_entity_1 = require("../MlTipoComplemento/MlTipoComplemento.entity");
let MlComplemento = class MlComplemento {
    serialize() {
        return this;
    }
};
exports.MlComplemento = MlComplemento;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'bigint',
        name: 'IDCOMPLEMENTO'
    }),
    __metadata("design:type", Number)
], MlComplemento.prototype, "idComplemento", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'VLCOMPLEMENTO'
    }),
    __metadata("design:type", String)
], MlComplemento.prototype, "vlComplemento", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'ORDEM'
    }),
    __metadata("design:type", Number)
], MlComplemento.prototype, "ordem", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'UUIDCOMPLEMENTO'
    }),
    (0, typeorm_1.Generated)('uuid'),
    __metadata("design:type", String)
], MlComplemento.prototype, "uuidComplemento", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => MlTipoComplemento_entity_1.MlTipoComplemento),
    (0, typeorm_1.JoinColumn)({ name: 'IDTIPOCOMPLEMENTO' }),
    __metadata("design:type", MlTipoComplemento_entity_1.MlTipoComplemento)
], MlComplemento.prototype, "idTipoComplemento", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => MlEndereco_entity_1.MlEnderecoModel),
    (0, typeorm_1.JoinColumn)({ name: 'IDENDERECO' }),
    __metadata("design:type", MlEndereco_entity_1.MlEnderecoModel)
], MlComplemento.prototype, "idEndereco", void 0);
exports.MlComplemento = MlComplemento = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLCOMPLEMENTO'
    })
], MlComplemento);
//# sourceMappingURL=MlComplemento.entity.js.map