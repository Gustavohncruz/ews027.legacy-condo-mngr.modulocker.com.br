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
exports.MlInstall = void 0;
const typeorm_1 = require("typeorm");
const filter_attribute_decorator_1 = require("../../../../components/ec018.query-filter.modulocker.com.br/core/filter-attribute.decorator");
const filter_types_1 = require("../../../../components/ec018.query-filter.modulocker.com.br/core/filter-types");
const MlMcm_entity_1 = require("../MlMcm/MlMcm.entity");
let MlInstall = class MlInstall {
    serialize() {
        return this;
    }
};
exports.MlInstall = MlInstall;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'bigint',
        name: 'IDINSTALL'
    }),
    __metadata("design:type", Number)
], MlInstall.prototype, "idx", void 0);
__decorate([
    (0, filter_attribute_decorator_1.FilterAttribute)({
        name: 'site',
        operators: [
            filter_types_1.FilterOperatorsDef.eq,
            filter_types_1.FilterOperatorsDef.in
        ]
    }),
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'IDSITE'
    }),
    __metadata("design:type", String)
], MlInstall.prototype, "site", void 0);
__decorate([
    (0, filter_attribute_decorator_1.FilterAttribute)({
        name: 'id',
        operators: [
            filter_types_1.FilterOperatorsDef.eq,
            filter_types_1.FilterOperatorsDef.in
        ]
    }),
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'UUIDINSTALL',
        nullable: false,
    }),
    (0, typeorm_1.Generated)('uuid'),
    __metadata("design:type", String)
], MlInstall.prototype, "id", void 0);
__decorate([
    (0, filter_attribute_decorator_1.FilterAttribute)({
        name: 'description',
        operators: [
            filter_types_1.FilterOperatorsDef.like,
            filter_types_1.FilterOperatorsDef.eq
        ]
    }),
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'DSINSTALL',
        nullable: false,
    }),
    __metadata("design:type", String)
], MlInstall.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDINTEGRADOR'
    }),
    __metadata("design:type", Number)
], MlInstall.prototype, "idIntegrador", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'IDOWNER'
    }),
    __metadata("design:type", Number)
], MlInstall.prototype, "idOwner", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => MlMcm_entity_1.MlMcm, (mcm) => mcm.condo),
    __metadata("design:type", Array)
], MlInstall.prototype, "mcms", void 0);
exports.MlInstall = MlInstall = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLINSTALL'
    })
], MlInstall);
//# sourceMappingURL=condo.entity.js.map