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
exports.MlModule = void 0;
const typeorm_1 = require("typeorm");
let MlModule = class MlModule {
};
exports.MlModule = MlModule;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'int',
        name: 'IDMODULE'
    }),
    __metadata("design:type", Number)
], MlModule.prototype, "idModule", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDMCM'
    }),
    __metadata("design:type", Number)
], MlModule.prototype, "idMcm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'NRORDER'
    }),
    __metadata("design:type", Number)
], MlModule.prototype, "nrOrder", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'DSMODULE'
    }),
    __metadata("design:type", String)
], MlModule.prototype, "dsModule", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'OBS'
    }),
    __metadata("design:type", String)
], MlModule.prototype, "obs", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'SNMODULE'
    }),
    __metadata("design:type", String)
], MlModule.prototype, "snModule", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDTEMPLATEBOX'
    }),
    __metadata("design:type", Number)
], MlModule.prototype, "idTemplateBox", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'BRIDGEUID'
    }),
    __metadata("design:type", Number)
], MlModule.prototype, "bridgeUid", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'BRIDGEADDR'
    }),
    __metadata("design:type", Number)
], MlModule.prototype, "bridgeAddr", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'STMLMODULE'
    }),
    __metadata("design:type", Number)
], MlModule.prototype, "stMlModule", void 0);
exports.MlModule = MlModule = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLMODULE'
    })
], MlModule);
//# sourceMappingURL=MlModule.entity.js.map