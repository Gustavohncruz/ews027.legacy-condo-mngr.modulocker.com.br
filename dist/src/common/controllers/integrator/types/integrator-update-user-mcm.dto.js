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
exports.IntegradorUpdateUserToMcmDto = exports.UpdateUserComplementoDto = exports.ClientUserIntegradorDto = exports.McmListIntegradorDto = exports.UserComplDto = exports.ClientUserQtdDto = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
class ClientUserQtdDto {
}
exports.ClientUserQtdDto = ClientUserQtdDto;
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ClientUserQtdDto.prototype, "QTD", void 0);
class UserComplDto {
}
exports.UserComplDto = UserComplDto;
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UserComplDto.prototype, "IDCOMPLEMENTO", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UserComplDto.prototype, "IDENDERECO", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UserComplDto.prototype, "IDTIPOCOMPLEMENTO", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UserComplDto.prototype, "VLCOMPLEMENTO", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UserComplDto.prototype, "DSCOMPLEMENTO", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UserComplDto.prototype, "UUIDTIPOCOMPLEMENTO", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UserComplDto.prototype, "UUIDCOMPLEMENTO", void 0);
class McmListIntegradorDto {
}
exports.McmListIntegradorDto = McmListIntegradorDto;
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], McmListIntegradorDto.prototype, "IDMCM", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], McmListIntegradorDto.prototype, "DSMCM", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], McmListIntegradorDto.prototype, "IDOWNER", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], McmListIntegradorDto.prototype, "IDENDERECO", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], McmListIntegradorDto.prototype, "LOGRADOURO", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], McmListIntegradorDto.prototype, "NUMERO", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], McmListIntegradorDto.prototype, "BAIRRO", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], McmListIntegradorDto.prototype, "CEP", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], McmListIntegradorDto.prototype, "DSCIDADE", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], McmListIntegradorDto.prototype, "UF", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], McmListIntegradorDto.prototype, "FLUSERADM", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], McmListIntegradorDto.prototype, "IDSITE", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], McmListIntegradorDto.prototype, "DSINSTALL", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], McmListIntegradorDto.prototype, "UUIDINSTALL", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], McmListIntegradorDto.prototype, "UUIDINTEGRADOR", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], McmListIntegradorDto.prototype, "UUIDUSUARIOMCM", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], McmListIntegradorDto.prototype, "UUIDMCM", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => UserComplDto),
    __metadata("design:type", Array)
], McmListIntegradorDto.prototype, "ENDECOMPL", void 0);
class ClientUserIntegradorDto {
}
exports.ClientUserIntegradorDto = ClientUserIntegradorDto;
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ClientUserIntegradorDto.prototype, "IDUSUARIO", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ClientUserIntegradorDto.prototype, "NMUSUARIO", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ClientUserIntegradorDto.prototype, "TELEFONE", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ClientUserIntegradorDto.prototype, "OBS", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ClientUserIntegradorDto.prototype, "PSW", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ClientUserIntegradorDto.prototype, "SYSTEMOP", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ClientUserIntegradorDto.prototype, "VERSIONOP", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ClientUserIntegradorDto.prototype, "STUSUARIO", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ClientUserIntegradorDto.prototype, "GUID", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ClientUserIntegradorDto.prototype, "NICKNAME", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ClientUserIntegradorDto.prototype, "CADEIRANTE", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ClientUserIntegradorDto.prototype, "RECEIVEINCOMMONBOXES", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ClientUserIntegradorDto.prototype, "UUIDUSUARIO", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => McmListIntegradorDto),
    __metadata("design:type", Array)
], ClientUserIntegradorDto.prototype, "MCMLIST", void 0);
class UpdateUserComplementoDto {
}
exports.UpdateUserComplementoDto = UpdateUserComplementoDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateUserComplementoDto.prototype, "UUIDCOMPLEMENTO", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateUserComplementoDto.prototype, "UUIDTIPOCOMPLEMENTO", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserComplementoDto.prototype, "VLCOMPLEMENTO", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateUserComplementoDto.prototype, "DSCOMPLEMENTO", void 0);
class IntegradorUpdateUserToMcmDto {
}
exports.IntegradorUpdateUserToMcmDto = IntegradorUpdateUserToMcmDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], IntegradorUpdateUserToMcmDto.prototype, "UUIDUSUARIO", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], IntegradorUpdateUserToMcmDto.prototype, "UUIDMCM", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], IntegradorUpdateUserToMcmDto.prototype, "FLUSERADM", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => UpdateUserComplementoDto),
    __metadata("design:type", Array)
], IntegradorUpdateUserToMcmDto.prototype, "COMPLEMENTO", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], IntegradorUpdateUserToMcmDto.prototype, "UUIDUSUARIOMCM", void 0);
//# sourceMappingURL=integrator-update-user-mcm.dto.js.map