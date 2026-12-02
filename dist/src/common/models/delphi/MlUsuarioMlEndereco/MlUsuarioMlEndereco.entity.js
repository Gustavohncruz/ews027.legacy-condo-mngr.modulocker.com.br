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
exports.MlUsuarioMlEndereco = void 0;
const typeorm_1 = require("typeorm");
let MlUsuarioMlEndereco = class MlUsuarioMlEndereco {
    serialize() {
        return this;
    }
};
exports.MlUsuarioMlEndereco = MlUsuarioMlEndereco;
__decorate([
    (0, typeorm_1.PrimaryColumn)({
        type: 'int',
        name: 'IDENDERECO'
    }),
    __metadata("design:type", Number)
], MlUsuarioMlEndereco.prototype, "idEndereco", void 0);
__decorate([
    (0, typeorm_1.PrimaryColumn)({
        type: 'int',
        name: 'IDUSUARIO'
    }),
    __metadata("design:type", Number)
], MlUsuarioMlEndereco.prototype, "idUsuario", void 0);
__decorate([
    (0, typeorm_1.PrimaryColumn)({
        type: 'int',
        name: 'IDMCM'
    }),
    __metadata("design:type", Number)
], MlUsuarioMlEndereco.prototype, "idMcm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'UUIDENDERECODUSUARIOMCM'
    }),
    __metadata("design:type", String)
], MlUsuarioMlEndereco.prototype, "uuidEnderecoDUsuarioMcm", void 0);
exports.MlUsuarioMlEndereco = MlUsuarioMlEndereco = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLUSUARIO_MLENDERECO'
    })
], MlUsuarioMlEndereco);
//# sourceMappingURL=MlUsuarioMlEndereco.entity.js.map