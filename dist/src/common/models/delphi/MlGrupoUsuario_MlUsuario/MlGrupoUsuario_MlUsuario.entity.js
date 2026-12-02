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
exports.MlGrupoUsuario_MlUsuario = void 0;
const typeorm_1 = require("typeorm");
let MlGrupoUsuario_MlUsuario = class MlGrupoUsuario_MlUsuario {
};
exports.MlGrupoUsuario_MlUsuario = MlGrupoUsuario_MlUsuario;
__decorate([
    (0, typeorm_1.PrimaryColumn)({
        type: 'int',
        name: 'IDGRUPOUSUARIO'
    }),
    __metadata("design:type", Number)
], MlGrupoUsuario_MlUsuario.prototype, "idGrupoUsuario", void 0);
__decorate([
    (0, typeorm_1.PrimaryColumn)({
        type: 'int',
        name: 'IDUSUARIO'
    }),
    __metadata("design:type", Number)
], MlGrupoUsuario_MlUsuario.prototype, "idUsuario", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'FLUSERADM'
    }),
    __metadata("design:type", Number)
], MlGrupoUsuario_MlUsuario.prototype, "flUserAdm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDPERFILUSUARIO'
    }),
    __metadata("design:type", Number)
], MlGrupoUsuario_MlUsuario.prototype, "idPerfilUsuario", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'STUSUARIO'
    }),
    __metadata("design:type", Number)
], MlGrupoUsuario_MlUsuario.prototype, "stUsuario", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'UUIDUSUARIOMCM'
    }),
    (0, typeorm_1.Generated)('uuid'),
    __metadata("design:type", String)
], MlGrupoUsuario_MlUsuario.prototype, "uuidUsuarioMcm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDTIPONOTIFICACAO'
    }),
    __metadata("design:type", Number)
], MlGrupoUsuario_MlUsuario.prototype, "idTipoNotificacao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DHDELETE'
    }),
    __metadata("design:type", Date)
], MlGrupoUsuario_MlUsuario.prototype, "dhDelete", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DHINSERT'
    }),
    __metadata("design:type", Date)
], MlGrupoUsuario_MlUsuario.prototype, "dhInsert", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDREST'
    }),
    __metadata("design:type", Number)
], MlGrupoUsuario_MlUsuario.prototype, "idRest", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDUSUARIOREST'
    }),
    __metadata("design:type", Number)
], MlGrupoUsuario_MlUsuario.prototype, "idUsuarioRest", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DTLOG'
    }),
    __metadata("design:type", Date)
], MlGrupoUsuario_MlUsuario.prototype, "dtLog", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'FLMANAGEMENTAPP'
    }),
    __metadata("design:type", Number)
], MlGrupoUsuario_MlUsuario.prototype, "flManagementApp", void 0);
exports.MlGrupoUsuario_MlUsuario = MlGrupoUsuario_MlUsuario = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLGRUPOUSUARIO_MLUSUARIO'
    })
], MlGrupoUsuario_MlUsuario);
//# sourceMappingURL=MlGrupoUsuario_MlUsuario.entity.js.map