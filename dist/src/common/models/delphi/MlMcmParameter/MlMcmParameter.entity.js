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
exports.MlMcmParameter = void 0;
const typeorm_1 = require("typeorm");
let MlMcmParameter = class MlMcmParameter {
    serialize() {
        return this;
    }
};
exports.MlMcmParameter = MlMcmParameter;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'bigint',
        name: 'IDMCMPARAMETER'
    }),
    __metadata("design:type", Number)
], MlMcmParameter.prototype, "idMcmParameter", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'bigint',
        name: 'IDMCM'
    }),
    __metadata("design:type", Number)
], MlMcmParameter.prototype, "idMcm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'CHAVE'
    }),
    __metadata("design:type", String)
], MlMcmParameter.prototype, "chave", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'VALOR'
    }),
    __metadata("design:type", String)
], MlMcmParameter.prototype, "valor", void 0);
exports.MlMcmParameter = MlMcmParameter = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLMCMPARAMETER'
    })
], MlMcmParameter);
//# sourceMappingURL=MlMcmParameter.entity.js.map