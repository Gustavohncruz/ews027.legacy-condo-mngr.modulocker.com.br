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
exports.MlBox = void 0;
const typeorm_1 = require("typeorm");
let MlBox = class MlBox {
    serialize() {
        return this;
    }
};
exports.MlBox = MlBox;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'int',
        name: 'IDBOX'
    }),
    __metadata("design:type", Number)
], MlBox.prototype, "idBox", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDPARAMETRO'
    }),
    __metadata("design:type", Number)
], MlBox.prototype, "idParametro", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDUNIDADELOGICA'
    }),
    __metadata("design:type", Number)
], MlBox.prototype, "idUnidadeLogica", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDTAMANHOBOX'
    }),
    __metadata("design:type", Number)
], MlBox.prototype, "idTamanhoBox", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'SITUACAO'
    }),
    __metadata("design:type", Number)
], MlBox.prototype, "situacao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DHINSTALACAO'
    }),
    __metadata("design:type", Date)
], MlBox.prototype, "dhInstalacao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DHATIVACAO'
    }),
    __metadata("design:type", Date)
], MlBox.prototype, "dhAtivacao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DHDESINSTALACAO'
    }),
    __metadata("design:type", Date)
], MlBox.prototype, "dhDesinstalacao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'LINHA'
    }),
    __metadata("design:type", Number)
], MlBox.prototype, "linha", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'COLUNA'
    }),
    __metadata("design:type", Number)
], MlBox.prototype, "coluna", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'NUMERO'
    }),
    __metadata("design:type", Number)
], MlBox.prototype, "numero", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'DRIVERBOX'
    }),
    __metadata("design:type", Number)
], MlBox.prototype, "driverBox", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'CHANNEL'
    }),
    __metadata("design:type", Number)
], MlBox.prototype, "channel", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDTEMPLATEBOXDETAIL'
    }),
    __metadata("design:type", Number)
], MlBox.prototype, "idTemplateBoxDetail", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'TAG'
    }),
    __metadata("design:type", Number)
], MlBox.prototype, "tag", void 0);
exports.MlBox = MlBox = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLBOX'
    })
], MlBox);
//# sourceMappingURL=MlBox.entity.js.map