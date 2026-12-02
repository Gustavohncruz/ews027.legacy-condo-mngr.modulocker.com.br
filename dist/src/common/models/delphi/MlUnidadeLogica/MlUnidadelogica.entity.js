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
exports.MlUnidadeLogica = void 0;
const typeorm_1 = require("typeorm");
let MlUnidadeLogica = class MlUnidadeLogica {
    serialize() {
        return this;
    }
};
exports.MlUnidadeLogica = MlUnidadeLogica;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'int',
        name: 'IDUNIDADELOGICA'
    }),
    __metadata("design:type", Number)
], MlUnidadeLogica.prototype, "idUnidadeLogica", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDMODELONEGOCIO'
    }),
    __metadata("design:type", Number)
], MlUnidadeLogica.prototype, "idModeloNegocio", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DHATIVACAO'
    }),
    __metadata("design:type", Date)
], MlUnidadeLogica.prototype, "dhAtivacao", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDMODULE'
    }),
    __metadata("design:type", Number)
], MlUnidadeLogica.prototype, "idModule", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'DSUNIDADE'
    }),
    __metadata("design:type", String)
], MlUnidadeLogica.prototype, "dsUnidade", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'STUNIDADELOGICA'
    }),
    __metadata("design:type", Number)
], MlUnidadeLogica.prototype, "stUnidadeLogica", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'UUIDUNIDADELOGICA'
    }),
    (0, typeorm_1.Generated)('uuid'),
    __metadata("design:type", String)
], MlUnidadeLogica.prototype, "uuidUnidadeLogica", void 0);
exports.MlUnidadeLogica = MlUnidadeLogica = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLUNIDADELOGICA'
    })
], MlUnidadeLogica);
//# sourceMappingURL=MlUnidadelogica.entity.js.map