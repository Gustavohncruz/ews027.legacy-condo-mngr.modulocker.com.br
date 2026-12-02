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
exports.RegistryNewModulockerDto = exports.RegistryNewAddressDto = exports.RegistryNewModuleDto = exports.RegistryParameterDto = exports.RegistryBoxesDto = exports.RegistryBoxItemDto = exports.RegistryBoxDto = exports.RegistryModuleDto = exports.RegistryDeliverySettingsDto = exports.RegistryModulockerDto = exports.RegistryComplementTypeOrderDto = exports.RegistryComplementTypeReplaceDto = exports.RegistryComplementTypeDto = exports.RegistryAddressDto = exports.RegistryOwnerDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
class RegistryOwnerDto {
}
exports.RegistryOwnerDto = RegistryOwnerDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryOwnerDto.prototype, "razaoSocial", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Só os dígitos são gravados' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryOwnerDto.prototype, "cnpj", void 0);
class RegistryAddressDto {
}
exports.RegistryAddressDto = RegistryAddressDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryAddressDto.prototype, "street", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryAddressDto.prototype, "number", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryAddressDto.prototype, "district", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryAddressDto.prototype, "zipCode", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Do catálogo cities' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryAddressDto.prototype, "cityId", void 0);
class RegistryComplementTypeDto {
}
exports.RegistryComplementTypeDto = RegistryComplementTypeDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Do catálogo complement-types' }),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryComplementTypeDto.prototype, "typeId", void 0);
class RegistryComplementTypeReplaceDto {
}
exports.RegistryComplementTypeReplaceDto = RegistryComplementTypeReplaceDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Do catálogo complement-types' }),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryComplementTypeReplaceDto.prototype, "newTypeId", void 0);
class RegistryComplementTypeOrderDto {
}
exports.RegistryComplementTypeOrderDto = RegistryComplementTypeOrderDto;
__decorate([
    (0, swagger_1.ApiProperty)({ type: [Number], description: 'Todos os tipos do modulocker, na ordem nova' }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayNotEmpty)(),
    (0, class_validator_1.IsInt)({ each: true }),
    __metadata("design:type", Array)
], RegistryComplementTypeOrderDto.prototype, "typeIds", void 0);
class RegistryModulockerDto {
}
exports.RegistryModulockerDto = RegistryModulockerDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryModulockerDto.prototype, "site", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryModulockerDto.prototype, "condoDescription", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ nullable: true, description: 'null remove o integrador' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.ValidateIf)((_, value) => value !== null),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryModulockerDto.prototype, "integratorId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryModulockerDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Do catálogo statuses' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryModulockerDto.prototype, "statusId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], RegistryModulockerDto.prototype, "automaticApprove", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryModulockerDto.prototype, "serialNumber", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryModulockerDto.prototype, "ip", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryModulockerDto.prototype, "cahtaValidityMinutes", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Do catálogo partners' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryModulockerDto.prototype, "partnerId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Do catálogo modalities' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryModulockerDto.prototype, "modalityId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Do catálogo contract-types' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryModulockerDto.prototype, "contractTypeId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Do catálogo concierge-types' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryModulockerDto.prototype, "conciergeTypeId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryModulockerDto.prototype, "notes", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], RegistryModulockerDto.prototype, "blockHandicap", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Do catálogo protobuffers' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryModulockerDto.prototype, "protobufferId", void 0);
class RegistryDeliverySettingsDto {
}
exports.RegistryDeliverySettingsDto = RegistryDeliverySettingsDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Do catálogo deliverers' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryDeliverySettingsDto.prototype, "deliverer", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Do catálogo siren-modes' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryDeliverySettingsDto.prototype, "sirenMode", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Do catálogo regular-delivery-modes' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryDeliverySettingsDto.prototype, "regularDeliveryMode", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], RegistryDeliverySettingsDto.prototype, "viewQrCode", void 0);
class RegistryModuleDto {
}
exports.RegistryModuleDto = RegistryModuleDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryModuleDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryModuleDto.prototype, "bridgeAddr", void 0);
class RegistryBoxDto {
}
exports.RegistryBoxDto = RegistryBoxDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Do catálogo box-parameters; sem ele, valem as flags' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryBoxDto.prototype, "parameterId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], RegistryBoxDto.prototype, "handicap", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], RegistryBoxDto.prototype, "reserved", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], RegistryBoxDto.prototype, "thermal", void 0);
class RegistryBoxItemDto extends RegistryBoxDto {
}
exports.RegistryBoxItemDto = RegistryBoxItemDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryBoxItemDto.prototype, "tag", void 0);
class RegistryBoxesDto {
}
exports.RegistryBoxesDto = RegistryBoxesDto;
__decorate([
    (0, swagger_1.ApiProperty)({ type: [RegistryBoxItemDto] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayNotEmpty)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => RegistryBoxItemDto),
    __metadata("design:type", Array)
], RegistryBoxesDto.prototype, "boxes", void 0);
class RegistryParameterDto {
}
exports.RegistryParameterDto = RegistryParameterDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryParameterDto.prototype, "value", void 0);
class RegistryNewModuleDto {
}
exports.RegistryNewModuleDto = RegistryNewModuleDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Do catálogo templates' }),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryNewModuleDto.prototype, "templateId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryNewModuleDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryNewModuleDto.prototype, "notes", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Ordem e endereço do bridge; sem ela, a seguinte à dos armários' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryNewModuleDto.prototype, "order", void 0);
class RegistryNewAddressDto {
}
exports.RegistryNewAddressDto = RegistryNewAddressDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryNewAddressDto.prototype, "street", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryNewAddressDto.prototype, "number", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryNewAddressDto.prototype, "district", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Só os dígitos são gravados' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryNewAddressDto.prototype, "zipCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Do catálogo cities' }),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryNewAddressDto.prototype, "cityId", void 0);
class RegistryNewModulockerDto {
}
exports.RegistryNewModulockerDto = RegistryNewModulockerDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryNewModulockerDto.prototype, "razaoSocial", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Só os dígitos são gravados' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryNewModulockerDto.prototype, "cnpj", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: RegistryNewAddressDto }),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => RegistryNewAddressDto),
    __metadata("design:type", RegistryNewAddressDto)
], RegistryNewModulockerDto.prototype, "address", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Sem ele, as iniciais da razão social e a data, como o MCMManut' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryNewModulockerDto.prototype, "site", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Do catálogo integrators' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryNewModulockerDto.prototype, "integratorId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Sem ela, a razão social sem acento' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryNewModulockerDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Padrão 1440' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryNewModulockerDto.prototype, "cahtaValidityMinutes", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Padrão 127.0.0.1, como o MCMManut' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryNewModulockerDto.prototype, "ip", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegistryNewModulockerDto.prototype, "notes", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Do catálogo statuses; padrão 0' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryNewModulockerDto.prototype, "statusId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Padrão true' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], RegistryNewModulockerDto.prototype, "automaticApprove", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Do catálogo partners; padrão 1' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryNewModulockerDto.prototype, "partnerId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Do catálogo modalities; padrão 1' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryNewModulockerDto.prototype, "modalityId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Do catálogo contract-types; padrão 1' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryNewModulockerDto.prototype, "contractTypeId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Do catálogo concierge-types; padrão 1' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryNewModulockerDto.prototype, "conciergeTypeId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Padrão false' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], RegistryNewModulockerDto.prototype, "blockHandicap", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Do catálogo protobuffers; padrão 0' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegistryNewModulockerDto.prototype, "protobufferId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ type: [Number], description: 'Do catálogo complement-types, na ordem' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsInt)({ each: true }),
    __metadata("design:type", Array)
], RegistryNewModulockerDto.prototype, "complementTypeIds", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [RegistryNewModuleDto], description: 'Ao menos um armário' }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayNotEmpty)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => RegistryNewModuleDto),
    __metadata("design:type", Array)
], RegistryNewModulockerDto.prototype, "modules", void 0);
//# sourceMappingURL=condo-admin-registry.dto.js.map