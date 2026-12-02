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
exports.MlCidadeModel = void 0;
const MlUf_entity_1 = require("./MlUf.entity");
const typeorm_1 = require("typeorm");
let MlCidadeModel = class MlCidadeModel {
};
exports.MlCidadeModel = MlCidadeModel;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'int',
        name: 'IDCIDADE'
    }),
    __metadata("design:type", Number)
], MlCidadeModel.prototype, "idCidade", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'DSCIDADE'
    }),
    __metadata("design:type", String)
], MlCidadeModel.prototype, "dsCidade", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'CODCIDADE'
    }),
    __metadata("design:type", String)
], MlCidadeModel.prototype, "codCidade", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDFUSOHORARIO'
    }),
    __metadata("design:type", Number)
], MlCidadeModel.prototype, "idFusoHorario", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => MlUf_entity_1.MlUfModel),
    (0, typeorm_1.JoinColumn)({ name: 'IDUF' }),
    __metadata("design:type", MlUf_entity_1.MlUfModel)
], MlCidadeModel.prototype, "uf", void 0);
exports.MlCidadeModel = MlCidadeModel = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLCIDADE'
    })
], MlCidadeModel);
//# sourceMappingURL=MlCidade.entity.js.map