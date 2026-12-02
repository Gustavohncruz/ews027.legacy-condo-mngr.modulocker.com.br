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
exports.MlEnderecoModel = void 0;
const MlCidade_entity_1 = require("./MlCidade.entity");
const typeorm_1 = require("typeorm");
const MlMcm_entity_1 = require("../MlMcm/MlMcm.entity");
const MlMcmComplementoPadrao_entity_1 = require("../MlMcmComplementoPadrao/MlMcmComplementoPadrao.entity");
let MlEnderecoModel = class MlEnderecoModel {
};
exports.MlEnderecoModel = MlEnderecoModel;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'int',
        name: 'IDENDERECO'
    }),
    __metadata("design:type", Number)
], MlEnderecoModel.prototype, "idEndereco", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'LOGRADOURO'
    }),
    __metadata("design:type", String)
], MlEnderecoModel.prototype, "logradouro", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'NUMERO'
    }),
    __metadata("design:type", String)
], MlEnderecoModel.prototype, "numero", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'COMPLEMENTO'
    }),
    __metadata("design:type", String)
], MlEnderecoModel.prototype, "complemento", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'BAIRRO'
    }),
    __metadata("design:type", String)
], MlEnderecoModel.prototype, "bairro", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'CEP'
    }),
    __metadata("design:type", String)
], MlEnderecoModel.prototype, "cep", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => MlMcm_entity_1.MlMcm, (mlMcm) => mlMcm.endereco),
    __metadata("design:type", Array)
], MlEnderecoModel.prototype, "mlMcm", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => MlMcmComplementoPadrao_entity_1.MlMcmComplementoPadrao, (complementoPadrao) => complementoPadrao.endereco),
    __metadata("design:type", Array)
], MlEnderecoModel.prototype, "mlMcmComplementosPadrao", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => MlCidade_entity_1.MlCidadeModel),
    (0, typeorm_1.JoinColumn)({ name: 'IDCIDADE' }),
    __metadata("design:type", MlCidade_entity_1.MlCidadeModel)
], MlEnderecoModel.prototype, "cidade", void 0);
exports.MlEnderecoModel = MlEnderecoModel = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLENDERECO'
    })
], MlEnderecoModel);
//# sourceMappingURL=MlEndereco.entity.js.map