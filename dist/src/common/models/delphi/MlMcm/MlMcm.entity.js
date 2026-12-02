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
exports.MlMcm = void 0;
const typeorm_1 = require("typeorm");
const MlEndereco_entity_1 = require("../MlEndereco/MlEndereco.entity");
const filter_attribute_decorator_1 = require("../../../../components/ec018.query-filter.modulocker.com.br/core/filter-attribute.decorator");
const filter_types_1 = require("../../../../components/ec018.query-filter.modulocker.com.br/core/filter-types");
const condo_entity_1 = require("../Condo/condo.entity");
let MlMcm = class MlMcm {
};
exports.MlMcm = MlMcm;
__decorate([
    (0, filter_attribute_decorator_1.FilterAttribute)({
        name: 'idx',
        operators: [
            filter_types_1.FilterOperatorsDef.eq,
            filter_types_1.FilterOperatorsDef.in
        ]
    }),
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'int',
        name: 'IDMCM'
    }),
    __metadata("design:type", Number)
], MlMcm.prototype, "idMcm", void 0);
__decorate([
    (0, filter_attribute_decorator_1.FilterAttribute)({
        name: 'serialNumber',
        operators: [
            filter_types_1.FilterOperatorsDef.eq,
            filter_types_1.FilterOperatorsDef.in
        ]
    }),
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'SNMCM'
    }),
    __metadata("design:type", String)
], MlMcm.prototype, "snMcm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DHINSTALACAO'
    }),
    __metadata("design:type", Date)
], MlMcm.prototype, "installationDate", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DHATIVACAO'
    }),
    __metadata("design:type", Date)
], MlMcm.prototype, "activationDate", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'datetime',
        name: 'DHDESINSTALACAO'
    }),
    __metadata("design:type", Date)
], MlMcm.prototype, "uninstallationDate", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'UID'
    }),
    __metadata("design:type", String)
], MlMcm.prototype, "uid", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'SEED'
    }),
    __metadata("design:type", String)
], MlMcm.prototype, "seed", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'DSMCM'
    }),
    __metadata("design:type", String)
], MlMcm.prototype, "descriptionMcm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'OBS'
    }),
    __metadata("design:type", String)
], MlMcm.prototype, "observation", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'CONNID'
    }),
    __metadata("design:type", String)
], MlMcm.prototype, "connectionId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'float',
        name: 'LAT'
    }),
    __metadata("design:type", Number)
], MlMcm.prototype, "latitude", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'float',
        name: 'LON'
    }),
    __metadata("design:type", Number)
], MlMcm.prototype, "longitude", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'IP'
    }),
    __metadata("design:type", String)
], MlMcm.prototype, "ipAddress", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'STMCM'
    }),
    __metadata("design:type", Number)
], MlMcm.prototype, "stateMcm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'ENABLEOFFLINEPICKUP'
    }),
    __metadata("design:type", Number)
], MlMcm.prototype, "enableOfflinePickup", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'CAHTAVALIDITYMIN'
    }),
    __metadata("design:type", Number)
], MlMcm.prototype, "validityMinutes", void 0);
__decorate([
    (0, filter_attribute_decorator_1.FilterAttribute)({
        name: 'id',
        operators: [
            filter_types_1.FilterOperatorsDef.eq,
            filter_types_1.FilterOperatorsDef.eq,
        ]
    }),
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'UUIDMCM'
    }),
    __metadata("design:type", String)
], MlMcm.prototype, "uuidMcm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'APROVACAOAUTOMATICA'
    }),
    __metadata("design:type", Number)
], MlMcm.prototype, "automaticApproval", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'ISUPGRADED'
    }),
    __metadata("design:type", Number)
], MlMcm.prototype, "isUpgraded", void 0);
__decorate([
    (0, filter_attribute_decorator_1.FilterAttribute)({
        name: 'labelmcm',
        operators: [
            filter_types_1.FilterOperatorsDef.like,
            filter_types_1.FilterOperatorsDef.eq
        ]
    }),
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'ETIQUETAMCM'
    }),
    __metadata("design:type", String)
], MlMcm.prototype, "labelMcm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'ISBROKER_MODULOCKER'
    }),
    __metadata("design:type", Number)
], MlMcm.prototype, "isBrokerModulocker", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'TECNOLOGIACOMUNICACAO'
    }),
    __metadata("design:type", Number)
], MlMcm.prototype, "communicationTechnology", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'VERSAOTABLET'
    }),
    __metadata("design:type", String)
], MlMcm.prototype, "tabletVersion", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        name: 'FLBLOCKCADEIRANTE'
    }),
    __metadata("design:type", Number)
], MlMcm.prototype, "wheelchairBlockFlag", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => condo_entity_1.MlInstall, (condo) => condo.mcms),
    (0, typeorm_1.JoinColumn)({ name: 'IDINSTALL' }),
    __metadata("design:type", condo_entity_1.MlInstall)
], MlMcm.prototype, "condo", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => MlEndereco_entity_1.MlEnderecoModel, (endereco) => endereco.mlMcm),
    (0, typeorm_1.JoinColumn)({ name: 'IDENDERECO' }),
    __metadata("design:type", MlEndereco_entity_1.MlEnderecoModel)
], MlMcm.prototype, "endereco", void 0);
exports.MlMcm = MlMcm = __decorate([
    (0, typeorm_1.Entity)({
        name: 'MLMCM'
    })
], MlMcm);
//# sourceMappingURL=MlMcm.entity.js.map