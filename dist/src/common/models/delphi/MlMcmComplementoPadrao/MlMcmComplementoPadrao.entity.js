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
exports.MlMcmComplementoPadrao = void 0;
const typeorm_1 = require("typeorm");
const MlEndereco_entity_1 = require("../MlEndereco/MlEndereco.entity");
const MlTipoComplemento_entity_1 = require("../MlTipoComplemento/MlTipoComplemento.entity");
let MlMcmComplementoPadrao = class MlMcmComplementoPadrao {
};
exports.MlMcmComplementoPadrao = MlMcmComplementoPadrao;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'int',
        name: 'IDMCM_COMPLEMENTOPADRAO'
    }),
    __metadata("design:type", Number)
], MlMcmComplementoPadrao.prototype, "idMcmComplementoPadrao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        length: 50,
        name: 'VLCOMPLEMENTO'
    }),
    __metadata("design:type", String)
], MlMcmComplementoPadrao.prototype, "value", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'SOMENTENUMERO',
        default: 0
    }),
    __metadata("design:type", Number)
], MlMcmComplementoPadrao.prototype, "somentoNumero", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'uniqueidentifier',
        name: 'UUIDMCM_COMPLEMENTOPADRAO',
        nullable: true
    }),
    __metadata("design:type", String)
], MlMcmComplementoPadrao.prototype, "uuidMcmComplementoPadrao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        nullable: true
    }),
    __metadata("design:type", Number)
], MlMcmComplementoPadrao.prototype, "ordem", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => MlEndereco_entity_1.MlEnderecoModel, (endereco) => endereco.mlMcm),
    (0, typeorm_1.JoinColumn)({ name: 'IDENDERECO' }),
    __metadata("design:type", MlEndereco_entity_1.MlEnderecoModel)
], MlMcmComplementoPadrao.prototype, "endereco", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => MlTipoComplemento_entity_1.MlTipoComplemento),
    (0, typeorm_1.JoinColumn)({ name: 'IDTIPOCOMPLEMENTO' }),
    __metadata("design:type", MlTipoComplemento_entity_1.MlTipoComplemento)
], MlMcmComplementoPadrao.prototype, "tipoComplemento", void 0);
exports.MlMcmComplementoPadrao = MlMcmComplementoPadrao = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLMCM_COMPLEMENTOPADRAO'
    })
], MlMcmComplementoPadrao);
//# sourceMappingURL=MlMcmComplementoPadrao.entity.js.map