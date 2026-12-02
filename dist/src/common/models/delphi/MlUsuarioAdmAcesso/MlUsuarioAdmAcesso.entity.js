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
exports.MlUsuarioAdmAcesso = void 0;
const typeorm_1 = require("typeorm");
let MlUsuarioAdmAcesso = class MlUsuarioAdmAcesso {
    serialize() {
        return this;
    }
};
exports.MlUsuarioAdmAcesso = MlUsuarioAdmAcesso;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'int',
        name: 'IDUSUARIOADMACESSO'
    }),
    __metadata("design:type", Number)
], MlUsuarioAdmAcesso.prototype, "idUsuarioAdmAcesso", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDUSUARIO'
    }),
    __metadata("design:type", Number)
], MlUsuarioAdmAcesso.prototype, "idUsuario", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDGRUPOUSUARIO'
    }),
    __metadata("design:type", Number)
], MlUsuarioAdmAcesso.prototype, "idGrupoUsuario", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'DIASEMANA'
    }),
    __metadata("design:type", String)
], MlUsuarioAdmAcesso.prototype, "diaSemana", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'INICIO'
    }),
    __metadata("design:type", String)
], MlUsuarioAdmAcesso.prototype, "inicio", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'FIM'
    }),
    __metadata("design:type", String)
], MlUsuarioAdmAcesso.prototype, "fim", void 0);
exports.MlUsuarioAdmAcesso = MlUsuarioAdmAcesso = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLUSUARIOADMACESSO'
    })
], MlUsuarioAdmAcesso);
//# sourceMappingURL=MlUsuarioAdmAcesso.entity.js.map