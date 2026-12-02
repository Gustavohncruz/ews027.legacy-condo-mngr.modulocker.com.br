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
exports.MlUfModel = void 0;
const typeorm_1 = require("typeorm");
let MlUfModel = class MlUfModel {
};
exports.MlUfModel = MlUfModel;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'int',
        name: 'IDUF'
    }),
    __metadata("design:type", Number)
], MlUfModel.prototype, "idUf", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'UF'
    }),
    __metadata("design:type", String)
], MlUfModel.prototype, "uf", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'DSUF'
    }),
    __metadata("design:type", String)
], MlUfModel.prototype, "dsUf", void 0);
exports.MlUfModel = MlUfModel = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLUF'
    })
], MlUfModel);
//# sourceMappingURL=MlUf.entity.js.map