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
exports.UsuarioUpdateDTO = exports.ModulockerGrupoUpdateDTO = exports.ComplementoUpdateDTO = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
class ComplementoUpdateDTO {
}
exports.ComplementoUpdateDTO = ComplementoUpdateDTO;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "UUID do complemento",
        example: "550E8400-E29B-41D4-A716-446655440222",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ComplementoUpdateDTO.prototype, "uuidComplemento", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "Descrição do complemento",
        example: "Torre",
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ComplementoUpdateDTO.prototype, "dsComplemento", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "Valor do complemento",
        example: "A",
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ComplementoUpdateDTO.prototype, "vlComplemento", void 0);
class ModulockerGrupoUpdateDTO {
}
exports.ModulockerGrupoUpdateDTO = ModulockerGrupoUpdateDTO;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "Serial NUmber Modulocker",
        example: "SN123",
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ModulockerGrupoUpdateDTO.prototype, "snMcm", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Flag administrador",
        example: 1,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ModulockerGrupoUpdateDTO.prototype, "flUserAdm", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Status usuário",
        example: 0,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ModulockerGrupoUpdateDTO.prototype, "stUsuario", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Acesso app gestão",
        example: 1,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ModulockerGrupoUpdateDTO.prototype, "flManagementApp", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Lista de complementos",
        type: [ComplementoUpdateDTO],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => ComplementoUpdateDTO),
    __metadata("design:type", Array)
], ModulockerGrupoUpdateDTO.prototype, "complemento", void 0);
class UsuarioUpdateDTO {
}
exports.UsuarioUpdateDTO = UsuarioUpdateDTO;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioUpdateDTO.prototype, "idUsuario", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Nome do usuário",
        example: "JOAO DA SILVA",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioUpdateDTO.prototype, "nmUsuario", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "CPF",
        example: "12345678901",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioUpdateDTO.prototype, "cpf", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Telefone",
        example: "5511999998888",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioUpdateDTO.prototype, "telefone", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "E-mail",
        example: "joao@email.com",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioUpdateDTO.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Token",
        example: "abc123",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioUpdateDTO.prototype, "token", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioUpdateDTO.prototype, "obs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioUpdateDTO.prototype, "login", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioUpdateDTO.prototype, "senha", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Token SMS",
        example: "998877",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioUpdateDTO.prototype, "smsToken", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Sistema operacional",
        example: "ANDROID",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioUpdateDTO.prototype, "systemOp", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Versão do sistema operacional",
        example: "14",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioUpdateDTO.prototype, "versionOp", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Status do usuário",
        example: 0,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioUpdateDTO.prototype, "stUsuario", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], UsuarioUpdateDTO.prototype, "dtUpdate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "GUID legado",
        example: "ABC-123",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioUpdateDTO.prototype, "guid", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Flag cadeirante",
        example: 0,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioUpdateDTO.prototype, "flCadeirante", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Nickname",
        example: "JOAO",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioUpdateDTO.prototype, "nickname", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Token adicional",
        example: "token-extra",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioUpdateDTO.prototype, "addToken", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], UsuarioUpdateDTO.prototype, "dtToken", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioUpdateDTO.prototype, "idParentUser", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioUpdateDTO.prototype, "flReceiveInCommonBoxes", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioUpdateDTO.prototype, "idParentMcm", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], UsuarioUpdateDTO.prototype, "dtAtivacao", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioUpdateDTO.prototype, "idStApp", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "UUID usuário",
        example: "550E8400-E29b-41D4-A716-446655440000",
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], UsuarioUpdateDTO.prototype, "uuidUsuario", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Token emergencial",
        example: "emerg123",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioUpdateDTO.prototype, "tokenEmergencial", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Versão app",
        example: "2.1.0",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioUpdateDTO.prototype, "appVersion", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Notificação WhatsApp",
        example: 1,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioUpdateDTO.prototype, "notifyWpp", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioUpdateDTO.prototype, "updatePsw", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioUpdateDTO.prototype, "complemento", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioUpdateDTO.prototype, "idRest", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioUpdateDTO.prototype, "idUsuarioRest", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], UsuarioUpdateDTO.prototype, "dtLog", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioUpdateDTO.prototype, "managementnodejs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioUpdateDTO.prototype, "syncNodeJs", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Lista de grupos Modulocker",
        type: [ModulockerGrupoUpdateDTO],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => ModulockerGrupoUpdateDTO),
    __metadata("design:type", Array)
], UsuarioUpdateDTO.prototype, "modulocker", void 0);
//# sourceMappingURL=usuarioUpdate.dto.js.map