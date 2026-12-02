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
exports.MlOwner = void 0;
const typeorm_1 = require("typeorm");
const MlEndereco_entity_1 = require("../MlEndereco/MlEndereco.entity");
let MlOwner = class MlOwner {
    serialize() {
        return this;
    }
};
exports.MlOwner = MlOwner;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'bigint',
        name: 'IDOWNER'
    }),
    __metadata("design:type", Number)
], MlOwner.prototype, "idOwner", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'RAZAOSOCIAL'
    }),
    __metadata("design:type", String)
], MlOwner.prototype, "razaoSocial", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'CNPJ'
    }),
    __metadata("design:type", String)
], MlOwner.prototype, "cnpj", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'bigint',
        name: 'IDENDERECO'
    }),
    __metadata("design:type", Number)
], MlOwner.prototype, "idEndereco", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => MlEndereco_entity_1.MlEnderecoModel),
    (0, typeorm_1.JoinColumn)({ name: 'IDENDERECO' }),
    __metadata("design:type", MlEndereco_entity_1.MlEnderecoModel)
], MlOwner.prototype, "endereco", void 0);
exports.MlOwner = MlOwner = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLOWNER'
    })
], MlOwner);
//# sourceMappingURL=MlOwner.entity.js.map