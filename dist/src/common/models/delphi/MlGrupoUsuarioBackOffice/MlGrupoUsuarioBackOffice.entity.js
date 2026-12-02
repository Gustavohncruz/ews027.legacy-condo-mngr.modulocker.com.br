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
exports.MlGrupoUsuarioBackOffice = void 0;
const typeorm_1 = require("typeorm");
let MlGrupoUsuarioBackOffice = class MlGrupoUsuarioBackOffice {
};
exports.MlGrupoUsuarioBackOffice = MlGrupoUsuarioBackOffice;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'int',
        name: 'IDGRUPOUSUARIO'
    }),
    __metadata("design:type", Number)
], MlGrupoUsuarioBackOffice.prototype, "idGrupoUsuario", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDPERMISSAOACESSO'
    }),
    __metadata("design:type", Number)
], MlGrupoUsuarioBackOffice.prototype, "idPermissaoAcesso", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'DSGRUPO'
    }),
    __metadata("design:type", String)
], MlGrupoUsuarioBackOffice.prototype, "dsGrupo", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDUNIDADELOGICA'
    }),
    __metadata("design:type", Number)
], MlGrupoUsuarioBackOffice.prototype, "idUnidadeLogica", void 0);
exports.MlGrupoUsuarioBackOffice = MlGrupoUsuarioBackOffice = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLGRUPOUSUARIOBACKOFFICE'
    })
], MlGrupoUsuarioBackOffice);
//# sourceMappingURL=MlGrupoUsuarioBackOffice.entity.js.map