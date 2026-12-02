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
exports.MlTemplateBoxDetail = void 0;
const typeorm_1 = require("typeorm");
let MlTemplateBoxDetail = class MlTemplateBoxDetail {
};
exports.MlTemplateBoxDetail = MlTemplateBoxDetail;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'int',
        name: 'IDTEMPLATEBOXDETAIL'
    }),
    __metadata("design:type", Number)
], MlTemplateBoxDetail.prototype, "idTemplateBoxDetail", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDTEMPLATEBOX'
    }),
    __metadata("design:type", Number)
], MlTemplateBoxDetail.prototype, "idTemplateBox", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDTAMANHOBOX'
    }),
    __metadata("design:type", Number)
], MlTemplateBoxDetail.prototype, "idTamanhoBox", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'ORDEM'
    }),
    __metadata("design:type", Number)
], MlTemplateBoxDetail.prototype, "ordem", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'LINHA'
    }),
    __metadata("design:type", Number)
], MlTemplateBoxDetail.prototype, "linha", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'COLUNA'
    }),
    __metadata("design:type", Number)
], MlTemplateBoxDetail.prototype, "coluna", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDPARAMETRO'
    }),
    __metadata("design:type", Number)
], MlTemplateBoxDetail.prototype, "idParametro", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'SLOT_INIC'
    }),
    __metadata("design:type", Number)
], MlTemplateBoxDetail.prototype, "slotInic", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'SLOT_FIM'
    }),
    __metadata("design:type", Number)
], MlTemplateBoxDetail.prototype, "slotFim", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'DTATUALIZACAO'
    }),
    __metadata("design:type", Number)
], MlTemplateBoxDetail.prototype, "dtAtualizacao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'CHANNEL'
    }),
    __metadata("design:type", Number)
], MlTemplateBoxDetail.prototype, "channel", void 0);
exports.MlTemplateBoxDetail = MlTemplateBoxDetail = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLTEMPLATEBOXDETAIL'
    })
], MlTemplateBoxDetail);
//# sourceMappingURL=MlTemplateBoxDetail.entity.js.map