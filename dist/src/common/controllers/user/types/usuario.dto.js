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
exports.UsuarioInsertDTO = exports.ModulockerGrupoInsertDTO = exports.ComplementoInsertDTO = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
class ComplementoInsertDTO {
}
exports.ComplementoInsertDTO = ComplementoInsertDTO;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "UUID do complemento",
        example: "550E8400-E29B-41D4-A716-446655440002",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ComplementoInsertDTO.prototype, "uuidComplemento", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "Descrição do complemento",
        example: "Torre",
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ComplementoInsertDTO.prototype, "dsComplemento", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "Valor do complemento",
        example: "A",
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ComplementoInsertDTO.prototype, "vlComplemento", void 0);
class ModulockerGrupoInsertDTO {
}
exports.ModulockerGrupoInsertDTO = ModulockerGrupoInsertDTO;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "SerialNumber do Modulocker",
        example: "",
    }),
    (0, class_validator_1.IsNotEmpty)({ message: 'O campo snMcm não pode ser vazio.' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ModulockerGrupoInsertDTO.prototype, "snMcm", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Flag administrador",
        example: 1,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ModulockerGrupoInsertDTO.prototype, "flUserAdm", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Status usuário",
        example: 1,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ModulockerGrupoInsertDTO.prototype, "stUsuario", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Acesso app gestão",
        example: 1,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ModulockerGrupoInsertDTO.prototype, "flManagementApp", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Lista de complementos",
        type: [ComplementoInsertDTO],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => ComplementoInsertDTO),
    __metadata("design:type", Array)
], ModulockerGrupoInsertDTO.prototype, "complemento", void 0);
class UsuarioInsertDTO {
}
exports.UsuarioInsertDTO = UsuarioInsertDTO;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "Nome do usuário",
        example: "JOAO DA SILVA",
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioInsertDTO.prototype, "nmUsuario", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "CPF do usuário",
        example: "12345678901",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioInsertDTO.prototype, "cpf", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "Telefone do usuário",
        example: "5511999998888",
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioInsertDTO.prototype, "telefone", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioInsertDTO.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Token do usuário",
        example: "abc123token",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioInsertDTO.prototype, "token", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioInsertDTO.prototype, "obs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioInsertDTO.prototype, "login", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioInsertDTO.prototype, "senha", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Token SMS",
        example: "998877",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioInsertDTO.prototype, "smsToken", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Sistema operacional",
        example: "ANDROID",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioInsertDTO.prototype, "systemOp", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Versão do sistema operacional",
        example: "14",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioInsertDTO.prototype, "versionOp", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioInsertDTO.prototype, "stUsuario", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], UsuarioInsertDTO.prototype, "dtUpdate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "GUID legado",
        example: "ABC-123",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioInsertDTO.prototype, "guid", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Flag cadeirante",
        example: 0,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioInsertDTO.prototype, "flCadeirante", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Apelido",
        example: "JOAO",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioInsertDTO.prototype, "nickname", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioInsertDTO.prototype, "addToken", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], UsuarioInsertDTO.prototype, "dtToken", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioInsertDTO.prototype, "idParentUser", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioInsertDTO.prototype, "flReceiveInCommonBoxes", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioInsertDTO.prototype, "idParentMcm", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], UsuarioInsertDTO.prototype, "dtAtivacao", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioInsertDTO.prototype, "idStApp", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "UUID do usuário",
        example: "550E8400-E29B-41D4-A716-446655440000",
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], UsuarioInsertDTO.prototype, "uuidUsuario", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Token emergencial",
        example: "emerg123",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioInsertDTO.prototype, "tokenEmergencial", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Versão do app",
        example: "2.1.0",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioInsertDTO.prototype, "appVersion", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Notificação WhatsApp",
        example: 1,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioInsertDTO.prototype, "notifyWpp", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioInsertDTO.prototype, "updatePsw", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioInsertDTO.prototype, "complemento", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioInsertDTO.prototype, "idRest", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioInsertDTO.prototype, "idUsuarioRest", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], UsuarioInsertDTO.prototype, "dtLog", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioInsertDTO.prototype, "managementnodejs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioInsertDTO.prototype, "syncNodeJs", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "Lista de grupos Modulocker",
        type: [ModulockerGrupoInsertDTO],
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => ModulockerGrupoInsertDTO),
    __metadata("design:type", Array)
], UsuarioInsertDTO.prototype, "modulocker", void 0);
//# sourceMappingURL=usuario.dto.js.map