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
exports.CondoInsertDTO = exports.CondoUpdateDTO = exports.MlOwnerMlTipoComplementoDTO = exports.MlOwnerMlTipoComplementoUpdateDTO = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const endereco_dto_1 = require("./endereco.dto");
class MlOwnerMlTipoComplementoUpdateDTO {
}
exports.MlOwnerMlTipoComplementoUpdateDTO = MlOwnerMlTipoComplementoUpdateDTO;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: "16319AED-9CA1-4736-A5DD-EDF2C4FBDFBE",
        description: "UUID do tipo complemento",
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], MlOwnerMlTipoComplementoUpdateDTO.prototype, "uuidTipoComplemento", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: "Torre",
        description: "Descrição do complemento",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], MlOwnerMlTipoComplementoUpdateDTO.prototype, "dsComplemento", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MlOwnerMlTipoComplementoUpdateDTO.prototype, "idOwner", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: 1,
        description: "Ordem de exibição",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MlOwnerMlTipoComplementoUpdateDTO.prototype, "ordem", void 0);
class MlOwnerMlTipoComplementoDTO {
}
exports.MlOwnerMlTipoComplementoDTO = MlOwnerMlTipoComplementoDTO;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: "Apto",
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], MlOwnerMlTipoComplementoDTO.prototype, "dsComplemento", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MlOwnerMlTipoComplementoDTO.prototype, "idOwner", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 1,
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MlOwnerMlTipoComplementoDTO.prototype, "ordem", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], MlOwnerMlTipoComplementoDTO.prototype, "uuidTipoComplemento", void 0);
class CondoUpdateDTO {
}
exports.CondoUpdateDTO = CondoUpdateDTO;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: "550E8400-E29B-41D4-A716-446655440000",
        description: "UUID do condomínio",
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CondoUpdateDTO.prototype, "uuidInstall", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: "CONDOMINIO COMERCIAL EASYTECH",
        description: "Nome do condomínio",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsAscii)({ message: 'Razão Social não pode conter acentos ou caracteres especiais.' }),
    __metadata("design:type", String)
], CondoUpdateDTO.prototype, "razaosocial", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: "12345678000199",
        description: "CNPJ do condomínio",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^[0-9]{14}$/, { message: 'O CNPJ deve conter exatamente 14 números, sem pontos, traços ou barras.' }),
    __metadata("design:type", String)
], CondoUpdateDTO.prototype, "cnpj", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: "CCE-260405",
        description: "Identificador do site",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CondoUpdateDTO.prototype, "idSite", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: "IMODULO",
        description: "Nome do integrador",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CondoUpdateDTO.prototype, "nmIntegrador", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: {
            logradouro: "RUA NATAL",
            numero: "275",
            bairro: "VILA BERTIOGA",
            cep: "07012003",
            cidade: {
                dscidade: "SAO PAULO"
            }
        },
        description: "Dados do endereço",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => endereco_dto_1.EnderecoDTO),
    __metadata("design:type", endereco_dto_1.EnderecoDTO)
], CondoUpdateDTO.prototype, "endereco", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        type: [MlOwnerMlTipoComplementoUpdateDTO],
        description: "Lista de complementos vinculados",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => MlOwnerMlTipoComplementoUpdateDTO),
    __metadata("design:type", Array)
], CondoUpdateDTO.prototype, "tipoComplemento", void 0);
class CondoInsertDTO {
}
exports.CondoInsertDTO = CondoInsertDTO;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: "550E8400-E29B-41D4-A716-446655440000",
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CondoInsertDTO.prototype, "uuidInstall", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: "CONDOMINIO COMERCIAL EASYTECH",
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsAscii)({ message: 'Razão Social não pode conter acentos ou caracteres especiais.' }),
    __metadata("design:type", String)
], CondoInsertDTO.prototype, "razaosocial", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: "12345678000199",
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^[0-9]{14}$/, { message: 'O CNPJ deve conter exatamente 14 números, sem pontos, traços ou barras.' }),
    __metadata("design:type", String)
], CondoInsertDTO.prototype, "cnpj", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: "CCE-260131",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CondoInsertDTO.prototype, "idSite", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: "IMODULO",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CondoInsertDTO.prototype, "nmIntegrador", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: {
            logradouro: "RUA NATAL",
            numero: "275",
            bairro: "VILA BERTIOGA",
            cep: "07012003",
            cidade: {
                dscidade: "SAO PAULO"
            }
        },
        description: "Dados do endereço",
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => endereco_dto_1.EnderecoDTO),
    __metadata("design:type", endereco_dto_1.EnderecoDTO)
], CondoInsertDTO.prototype, "endereco", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        type: [MlOwnerMlTipoComplementoDTO],
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => MlOwnerMlTipoComplementoDTO),
    __metadata("design:type", Array)
], CondoInsertDTO.prototype, "tipoComplemento", void 0);
//# sourceMappingURL=condo-update.dto.js.map