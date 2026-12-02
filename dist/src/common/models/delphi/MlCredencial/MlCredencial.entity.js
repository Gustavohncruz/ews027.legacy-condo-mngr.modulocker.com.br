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
exports.MlCredencial = void 0;
const typeorm_1 = require("typeorm");
let MlCredencial = class MlCredencial {
};
exports.MlCredencial = MlCredencial;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'int',
        name: 'IDCREDENCIAL'
    }),
    __metadata("design:type", Number)
], MlCredencial.prototype, "idCredencial", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDTRANSACAO'
    }),
    __metadata("design:type", Number)
], MlCredencial.prototype, "idTransacao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDUSUARIO'
    }),
    __metadata("design:type", Number)
], MlCredencial.prototype, "idUsuario", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        length: 500,
        name: 'QRCODE',
        nullable: true
    }),
    __metadata("design:type", String)
], MlCredencial.prototype, "qrCode", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        length: 300,
        name: 'PSW',
        nullable: true
    }),
    __metadata("design:type", String)
], MlCredencial.prototype, "psw", void 0);
exports.MlCredencial = MlCredencial = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLCREDENCIAL'
    })
], MlCredencial);
//# sourceMappingURL=MlCredencial.entity.js.map