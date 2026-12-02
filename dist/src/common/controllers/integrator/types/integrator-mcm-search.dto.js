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
exports.RegisterMCMDto = exports.ModuleDto = exports.BoxDto = exports.BoxParameterDto = exports.AccessPeriodDto = exports.AccessRestrictDto = exports.McmTipoComplementoDto = exports.McmComplementoDto = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
class McmComplementoDto {
}
exports.McmComplementoDto = McmComplementoDto;
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], McmComplementoDto.prototype, "IDCOMPLEMENTO", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], McmComplementoDto.prototype, "IDENDERECO", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], McmComplementoDto.prototype, "IDTIPOCOMPLEMENTO", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], McmComplementoDto.prototype, "VLCOMPLEMENTO", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], McmComplementoDto.prototype, "DSCOMPLEMENTO", void 0);
class McmTipoComplementoDto {
}
exports.McmTipoComplementoDto = McmTipoComplementoDto;
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], McmTipoComplementoDto.prototype, "IDTIPOCOMPLEMENTO", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], McmTipoComplementoDto.prototype, "DSCOMPLEMENTO", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], McmTipoComplementoDto.prototype, "UUIDTIPOCOMPLEMENTO", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], McmTipoComplementoDto.prototype, "ORDEM", void 0);
class AccessRestrictDto {
}
exports.AccessRestrictDto = AccessRestrictDto;
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], AccessRestrictDto.prototype, "IDACCESSRESTRICT", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AccessRestrictDto.prototype, "DSRESTRICT", void 0);
__decorate([
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], AccessRestrictDto.prototype, "DHBEGIN", void 0);
__decorate([
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], AccessRestrictDto.prototype, "DHEND", void 0);
class AccessPeriodDto {
}
exports.AccessPeriodDto = AccessPeriodDto;
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], AccessPeriodDto.prototype, "IDTEMPLATEPERIOD", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AccessPeriodDto.prototype, "DSPERIOD", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], AccessPeriodDto.prototype, "IDPERIOD", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], AccessPeriodDto.prototype, "DAYOFWEEK", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AccessPeriodDto.prototype, "DHBEGIN", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AccessPeriodDto.prototype, "DHEND", void 0);
class BoxParameterDto {
}
exports.BoxParameterDto = BoxParameterDto;
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], BoxParameterDto.prototype, "IDPARAMETER", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], BoxParameterDto.prototype, "IDPARAMETERDETAIL", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BoxParameterDto.prototype, "KEY", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BoxParameterDto.prototype, "VALUE", void 0);
class BoxDto {
}
exports.BoxDto = BoxDto;
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], BoxDto.prototype, "IDBOX", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], BoxDto.prototype, "IDPARAMETER", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], BoxDto.prototype, "IDLOGICUNITY", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], BoxDto.prototype, "IDSIZEBOX", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], BoxDto.prototype, "STBOX", void 0);
__decorate([
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Date)
], BoxDto.prototype, "DHINSTALL", void 0);
__decorate([
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Date)
], BoxDto.prototype, "DHACTIVATION", void 0);
__decorate([
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Date)
], BoxDto.prototype, "DHUNINSTALL", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], BoxDto.prototype, "LINE", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], BoxDto.prototype, "COLUMN", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], BoxDto.prototype, "TAGR", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BoxDto.prototype, "DSSIZE", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], BoxDto.prototype, "HEIGHT", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], BoxDto.prototype, "WIDTH", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], BoxDto.prototype, "DEPTH", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BoxDto.prototype, "SKU", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], BoxDto.prototype, "IDTYPEBOX", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BoxDto.prototype, "DSTYPEBOX", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], BoxDto.prototype, "IDOWNER", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], BoxDto.prototype, "DSOWNER", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], BoxDto.prototype, "CNPJ", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], BoxDto.prototype, "EXCLUSIVEBOX", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], BoxDto.prototype, "IDBUSINESSMODEL", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BoxDto.prototype, "DSBUSINESSMODEL", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], BoxDto.prototype, "DSPARAMETER", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], BoxDto.prototype, "IDTEMPLATEBOXDETAIL", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], BoxDto.prototype, "CHANNEL", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], BoxDto.prototype, "TAG", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => BoxParameterDto),
    __metadata("design:type", Array)
], BoxDto.prototype, "PARAMETERS", void 0);
class ModuleDto {
}
exports.ModuleDto = ModuleDto;
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ModuleDto.prototype, "IDMODULE", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ModuleDto.prototype, "IDMCM", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ModuleDto.prototype, "NRORDER", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ModuleDto.prototype, "DSMODULE", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ModuleDto.prototype, "OBS", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ModuleDto.prototype, "SNMODULE", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ModuleDto.prototype, "BRIDGEUID", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ModuleDto.prototype, "BRIDGEADDR", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ModuleDto.prototype, "IDTEMPLATEBOX", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => BoxDto),
    __metadata("design:type", Array)
], ModuleDto.prototype, "BOX", void 0);
class RegisterMCMDto {
}
exports.RegisterMCMDto = RegisterMCMDto;
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegisterMCMDto.prototype, "IDMCM", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegisterMCMDto.prototype, "IDENDERECO", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegisterMCMDto.prototype, "IDMODELOMCM", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegisterMCMDto.prototype, "IDSITE", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegisterMCMDto.prototype, "DSINSTALL", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegisterMCMDto.prototype, "UUIDINSTALL", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegisterMCMDto.prototype, "UUIDMCM", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegisterMCMDto.prototype, "SNMCM", void 0);
__decorate([
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], RegisterMCMDto.prototype, "DHINSTALACAO", void 0);
__decorate([
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], RegisterMCMDto.prototype, "DHATIVACAO", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegisterMCMDto.prototype, "UID", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegisterMCMDto.prototype, "SEED", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegisterMCMDto.prototype, "DSMCM", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], RegisterMCMDto.prototype, "OBS", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], RegisterMCMDto.prototype, "CONNID", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], RegisterMCMDto.prototype, "LAT", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], RegisterMCMDto.prototype, "LON", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegisterMCMDto.prototype, "IP", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegisterMCMDto.prototype, "LOGRADOURO", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegisterMCMDto.prototype, "NUMERO", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegisterMCMDto.prototype, "BAIRRO", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegisterMCMDto.prototype, "CEP", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegisterMCMDto.prototype, "DSCIDADE", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegisterMCMDto.prototype, "DSUF", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => McmComplementoDto),
    __metadata("design:type", Array)
], RegisterMCMDto.prototype, "COMPLEMENTO", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => McmTipoComplementoDto),
    __metadata("design:type", Array)
], RegisterMCMDto.prototype, "TIPOCOMPLEMENTO", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => AccessRestrictDto),
    __metadata("design:type", Array)
], RegisterMCMDto.prototype, "RESTRICTIONS", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => AccessPeriodDto),
    __metadata("design:type", Array)
], RegisterMCMDto.prototype, "ACCESSPERIOD", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => ModuleDto),
    __metadata("design:type", Array)
], RegisterMCMDto.prototype, "MODULE", void 0);
//# sourceMappingURL=integrator-mcm-search.dto.js.map