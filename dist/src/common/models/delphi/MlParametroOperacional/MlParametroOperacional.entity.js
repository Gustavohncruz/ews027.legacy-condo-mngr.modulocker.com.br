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
exports.MlParametroOperacional = void 0;
const typeorm_1 = require("typeorm");
let MlParametroOperacional = class MlParametroOperacional {
    serialize() {
        return this;
    }
};
exports.MlParametroOperacional = MlParametroOperacional;
__decorate([
    (0, typeorm_1.PrimaryColumn)({
        type: 'varchar',
        name: 'CHAVE'
    }),
    __metadata("design:type", String)
], MlParametroOperacional.prototype, "chave", void 0);
__decorate([
    (0, typeorm_1.PrimaryColumn)({
        type: 'int',
        name: 'IDMCM'
    }),
    __metadata("design:type", Number)
], MlParametroOperacional.prototype, "idMcm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'VALOR'
    }),
    __metadata("design:type", String)
], MlParametroOperacional.prototype, "valor", void 0);
exports.MlParametroOperacional = MlParametroOperacional = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLPARAMETROOPERACIONAL'
    })
], MlParametroOperacional);
//# sourceMappingURL=MlParametroOperacional.entity.js.map