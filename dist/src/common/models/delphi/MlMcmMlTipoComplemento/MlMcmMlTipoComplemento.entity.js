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
exports.MlMcmMlTipoComplemento = void 0;
const typeorm_1 = require("typeorm");
const MlTipoComplemento_entity_1 = require("../MlTipoComplemento/MlTipoComplemento.entity");
const MlMcm_entity_1 = require("../MlMcm/MlMcm.entity");
let MlMcmMlTipoComplemento = class MlMcmMlTipoComplemento {
    serialize() {
        return this;
    }
};
exports.MlMcmMlTipoComplemento = MlMcmMlTipoComplemento;
__decorate([
    (0, typeorm_1.PrimaryColumn)({
        type: 'int',
        name: 'IDTIPOCOMPLEMENTO'
    }),
    __metadata("design:type", Number)
], MlMcmMlTipoComplemento.prototype, "idTipoComplemento", void 0);
__decorate([
    (0, typeorm_1.PrimaryColumn)({
        type: 'int',
        name: 'IDMCM'
    }),
    __metadata("design:type", Number)
], MlMcmMlTipoComplemento.prototype, "idMcm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'ORDEM'
    }),
    __metadata("design:type", Number)
], MlMcmMlTipoComplemento.prototype, "ordem", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => MlTipoComplemento_entity_1.MlTipoComplemento),
    (0, typeorm_1.JoinColumn)({ name: "IDTIPOCOMPLEMENTO" }),
    __metadata("design:type", MlTipoComplemento_entity_1.MlTipoComplemento)
], MlMcmMlTipoComplemento.prototype, "tipoComplemento", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => MlMcm_entity_1.MlMcm),
    (0, typeorm_1.JoinColumn)({ name: "IDMCM" }),
    __metadata("design:type", MlMcm_entity_1.MlMcm)
], MlMcmMlTipoComplemento.prototype, "mcm", void 0);
exports.MlMcmMlTipoComplemento = MlMcmMlTipoComplemento = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLMCM_MLTIPOCOMPLEMENTO'
    })
], MlMcmMlTipoComplemento);
//# sourceMappingURL=MlMcmMlTipoComplemento.entity.js.map