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
exports.MlUsuario = void 0;
const typeorm_1 = require("typeorm");
let MlUsuario = class MlUsuario {
};
exports.MlUsuario = MlUsuario;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'int',
        name: 'IDUSUARIO'
    }),
    __metadata("design:type", Number)
], MlUsuario.prototype, "idUsuario", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'NMUSUARIO'
    }),
    __metadata("design:type", String)
], MlUsuario.prototype, "nmUsuario", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'CPF'
    }),
    __metadata("design:type", String)
], MlUsuario.prototype, "cpf", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'TELEFONE'
    }),
    __metadata("design:type", String)
], MlUsuario.prototype, "telefone", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'EMAIL'
    }),
    __metadata("design:type", String)
], MlUsuario.prototype, "email", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'TOKEN'
    }),
    __metadata("design:type", String)
], MlUsuario.prototype, "token", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'OBS'
    }),
    __metadata("design:type", String)
], MlUsuario.prototype, "obs", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'LOGIN'
    }),
    __metadata("design:type", String)
], MlUsuario.prototype, "login", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'SENHA'
    }),
    __metadata("design:type", String)
], MlUsuario.prototype, "senha", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'SMSTOKEN'
    }),
    __metadata("design:type", String)
], MlUsuario.prototype, "smsToken", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'SYSTEMOP'
    }),
    __metadata("design:type", String)
], MlUsuario.prototype, "systemOp", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'VERSIONOP'
    }),
    __metadata("design:type", String)
], MlUsuario.prototype, "versionOp", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'STUSUARIO'
    }),
    __metadata("design:type", Number)
], MlUsuario.prototype, "stUsuario", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DTUPDATE'
    }),
    __metadata("design:type", Date)
], MlUsuario.prototype, "dtUpdate", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'GUID'
    }),
    __metadata("design:type", String)
], MlUsuario.prototype, "guid", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'FLCADEIRANTE'
    }),
    __metadata("design:type", Number)
], MlUsuario.prototype, "flCadeirante", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'NICKNAME'
    }),
    __metadata("design:type", String)
], MlUsuario.prototype, "nickName", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'ADDTOKEN'
    }),
    __metadata("design:type", String)
], MlUsuario.prototype, "addToken", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DTTOKEN'
    }),
    __metadata("design:type", Date)
], MlUsuario.prototype, "dtToken", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDPARENTUSER'
    }),
    __metadata("design:type", Number)
], MlUsuario.prototype, "idParentUser", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'FLRECEIVEINCOMMONBOXES'
    }),
    __metadata("design:type", Number)
], MlUsuario.prototype, "flReceiveInCommOnBoxes", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDPARENTMCM'
    }),
    __metadata("design:type", Number)
], MlUsuario.prototype, "idParentMcm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DTATIVACAO'
    }),
    __metadata("design:type", Date)
], MlUsuario.prototype, "dtAtivacao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDSTAPP'
    }),
    __metadata("design:type", Number)
], MlUsuario.prototype, "idStApp", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'UUIDUSUARIO'
    }),
    (0, typeorm_1.Generated)('uuid'),
    __metadata("design:type", String)
], MlUsuario.prototype, "uuidUsuario", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'TOKENEMERGENCIAL'
    }),
    __metadata("design:type", String)
], MlUsuario.prototype, "tokenEmergencial", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'APPVERSION'
    }),
    __metadata("design:type", String)
], MlUsuario.prototype, "appVersion", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'NOTIFYWPP'
    }),
    __metadata("design:type", Number)
], MlUsuario.prototype, "notifyWpp", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'UPDATEPSW'
    }),
    __metadata("design:type", Number)
], MlUsuario.prototype, "updatePsw", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'COMPLEMENTO'
    }),
    __metadata("design:type", String)
], MlUsuario.prototype, "complemento", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDREST'
    }),
    __metadata("design:type", Number)
], MlUsuario.prototype, "idRest", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDUSUARIOREST'
    }),
    __metadata("design:type", Number)
], MlUsuario.prototype, "idUsuarioRest", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DTLOG'
    }),
    __metadata("design:type", Number)
], MlUsuario.prototype, "dtLog", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'MANAGEMENTNODEJS'
    }),
    __metadata("design:type", Number)
], MlUsuario.prototype, "managementnodejs", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'SYNCNODEJS'
    }),
    __metadata("design:type", Number)
], MlUsuario.prototype, "syncNodeJs", void 0);
exports.MlUsuario = MlUsuario = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLUSUARIO'
    })
], MlUsuario);
//# sourceMappingURL=MlUsuario.entity.js.map