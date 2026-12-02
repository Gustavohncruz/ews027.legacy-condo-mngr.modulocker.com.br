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
exports.CondoAdminUserPendingDecideDto = exports.CondoAdminUserPendingQueryDto = exports.CondoAdminUserBlockDto = exports.CondoAdminUserUpdateDto = exports.CondoAdminUserComplementDto = exports.CondoAdminUserInviteDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
class CondoAdminUserInviteDto {
}
exports.CondoAdminUserInviteDto = CondoAdminUserInviteDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Telefone com DDI, só dígitos', example: '5511999999999' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(30),
    __metadata("design:type", String)
], CondoAdminUserInviteDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Modulockers em que o morador entra; o primeiro é o que define o síndico', type: [String] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayNotEmpty)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], CondoAdminUserInviteDto.prototype, "modulockerIds", void 0);
class CondoAdminUserComplementDto {
}
exports.CondoAdminUserComplementDto = CondoAdminUserComplementDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Id do complemento, como vem no detalhe do usuário' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CondoAdminUserComplementDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Valor: a torre, o apartamento' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(50),
    __metadata("design:type", String)
], CondoAdminUserComplementDto.prototype, "value", void 0);
class CondoAdminUserUpdateDto {
}
exports.CondoAdminUserUpdateDto = CondoAdminUserUpdateDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(200),
    __metadata("design:type", String)
], CondoAdminUserUpdateDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(14),
    __metadata("design:type", String)
], CondoAdminUserUpdateDto.prototype, "cpf", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEmail)(),
    (0, class_validator_1.MaxLength)(100),
    __metadata("design:type", String)
], CondoAdminUserUpdateDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(50),
    __metadata("design:type", String)
], CondoAdminUserUpdateDto.prototype, "nickname", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300),
    __metadata("design:type", String)
], CondoAdminUserUpdateDto.prototype, "notes", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CondoAdminUserUpdateDto.prototype, "isHandicap", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CondoAdminUserUpdateDto.prototype, "receiveInCommonBoxes", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ type: [CondoAdminUserComplementDto] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => CondoAdminUserComplementDto),
    __metadata("design:type", Array)
], CondoAdminUserUpdateDto.prototype, "complements", void 0);
class CondoAdminUserBlockDto {
}
exports.CondoAdminUserBlockDto = CondoAdminUserBlockDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Condomínio (UUIDINSTALL, o id do condomínio no ews034) em que o morador está' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CondoAdminUserBlockDto.prototype, "condoId", void 0);
class CondoAdminUserPendingQueryDto {
}
exports.CondoAdminUserPendingQueryDto = CondoAdminUserPendingQueryDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Condomínio (UUIDINSTALL, o id do condomínio no ews034)' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CondoAdminUserPendingQueryDto.prototype, "condoId", void 0);
class CondoAdminUserPendingDecideDto {
}
exports.CondoAdminUserPendingDecideDto = CondoAdminUserPendingDecideDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Condomínio (UUIDINSTALL, o id do condomínio no ews034)' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CondoAdminUserPendingDecideDto.prototype, "condoId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Id do morador, como vem na lista de pendentes' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CondoAdminUserPendingDecideDto.prototype, "userId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'true aprova; false recusa e apaga o morador do legado' }),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CondoAdminUserPendingDecideDto.prototype, "approve", void 0);
//# sourceMappingURL=condo-admin-user.dto.js.map