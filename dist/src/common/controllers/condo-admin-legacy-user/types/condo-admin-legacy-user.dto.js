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
exports.CondoAdminLegacyUserDto = exports.CondoAdminLegacyUserKindDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
class CondoAdminLegacyUserKindDto {
}
exports.CondoAdminLegacyUserKindDto = CondoAdminLegacyUserKindDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Id do complemento (IDTIPOCOMPLEMENTO), como vem na lista do condomínio' }),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], CondoAdminLegacyUserKindDto.prototype, "kindId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Valor: a torre, o apartamento. Vazio deixa o complemento sem valor' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(50),
    __metadata("design:type", String)
], CondoAdminLegacyUserKindDto.prototype, "value", void 0);
class CondoAdminLegacyUserDto {
}
exports.CondoAdminLegacyUserDto = CondoAdminLegacyUserDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Condomínio (IDINSTALL)' }),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], CondoAdminLegacyUserDto.prototype, "condoId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(200),
    __metadata("design:type", String)
], CondoAdminLegacyUserDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Telefone com DDI, só dígitos. Na alteração, tem que ser o telefone gravado', example: '5511999999999' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(30),
    __metadata("design:type", String)
], CondoAdminLegacyUserDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ type: [CondoAdminLegacyUserKindDto] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => CondoAdminLegacyUserKindDto),
    __metadata("design:type", Array)
], CondoAdminLegacyUserDto.prototype, "kinds", void 0);
//# sourceMappingURL=condo-admin-legacy-user.dto.js.map