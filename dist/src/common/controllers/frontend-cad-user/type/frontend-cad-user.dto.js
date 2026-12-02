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
exports.FilterUsuarioDto = exports.UpdateUsuarioDto = exports.CreateUsuarioDto = exports.UsuarioMcmVinculoDto = exports.ComplementoItemDto = void 0;
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
class ComplementoItemDto {
}
exports.ComplementoItemDto = ComplementoItemDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ComplementoItemDto.prototype, "idComplemento", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ComplementoItemDto.prototype, "idTipoComplemento", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ComplementoItemDto.prototype, "ordem", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'O valor do complemento deve ser preenchido.' }),
    (0, class_validator_1.MaxLength)(50),
    (0, class_transformer_1.Transform)(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value)),
    __metadata("design:type", String)
], ComplementoItemDto.prototype, "vlComplemento", void 0);
class UsuarioMcmVinculoDto {
    constructor() {
        this.flUserAdm = 0;
        this.stUsuario = 0;
    }
}
exports.UsuarioMcmVinculoDto = UsuarioMcmVinculoDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UsuarioMcmVinculoDto.prototype, "uuidUsuarioMcm", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioMcmVinculoDto.prototype, "idMcm", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UsuarioMcmVinculoDto.prototype, "idGrupoUsuario", void 0);
__decorate([
    (0, class_validator_1.IsIn)([0, 1]),
    __metadata("design:type", Number)
], UsuarioMcmVinculoDto.prototype, "flUserAdm", void 0);
__decorate([
    (0, class_validator_1.IsIn)([0, 1, 2, 3]),
    __metadata("design:type", Number)
], UsuarioMcmVinculoDto.prototype, "stUsuario", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => ComplementoItemDto),
    __metadata("design:type", Array)
], UsuarioMcmVinculoDto.prototype, "complementos", void 0);
class CreateUsuarioDto {
    constructor() {
        this.flCadeirante = 0;
        this.notifyWpp = 0;
        this.stUsuario = 0;
    }
}
exports.CreateUsuarioDto = CreateUsuarioDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'O campo Usuário é obrigatório.' }),
    (0, class_validator_1.MaxLength)(50),
    (0, class_transformer_1.Transform)(({ value }) => value?.trim().toUpperCase()),
    __metadata("design:type", String)
], CreateUsuarioDto.prototype, "nmUsuario", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'O campo Telefone é obrigatório.' }),
    (0, class_validator_1.MaxLength)(30),
    (0, class_transformer_1.Transform)(({ value }) => value?.replace(/\D/g, '')),
    __metadata("design:type", String)
], CreateUsuarioDto.prototype, "telefone", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)([0, 1]),
    __metadata("design:type", Number)
], CreateUsuarioDto.prototype, "flCadeirante", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)([0, 1]),
    __metadata("design:type", Number)
], CreateUsuarioDto.prototype, "notifyWpp", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], CreateUsuarioDto.prototype, "stUsuario", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMinSize)(1, { message: 'É obrigatório vincular ao menos um Modulocker.' }),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => UsuarioMcmVinculoDto),
    __metadata("design:type", Array)
], CreateUsuarioDto.prototype, "mcms", void 0);
class UpdateUsuarioDto {
}
exports.UpdateUsuarioDto = UpdateUsuarioDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(50),
    (0, class_transformer_1.Transform)(({ value }) => value?.trim().toUpperCase()),
    __metadata("design:type", String)
], UpdateUsuarioDto.prototype, "nmUsuario", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(30),
    (0, class_transformer_1.Transform)(({ value }) => value?.replace(/\D/g, '')),
    __metadata("design:type", String)
], UpdateUsuarioDto.prototype, "telefone", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)([0, 1]),
    __metadata("design:type", Number)
], UpdateUsuarioDto.prototype, "flCadeirante", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)([0, 1]),
    __metadata("design:type", Number)
], UpdateUsuarioDto.prototype, "notifyWpp", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UpdateUsuarioDto.prototype, "stUsuario", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => UsuarioMcmVinculoDto),
    __metadata("design:type", Array)
], UpdateUsuarioDto.prototype, "mcms", void 0);
class FilterUsuarioDto {
    constructor() {
        this.page = 1;
        this.limit = 50;
    }
}
exports.FilterUsuarioDto = FilterUsuarioDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], FilterUsuarioDto.prototype, "filter", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], FilterUsuarioDto.prototype, "page", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], FilterUsuarioDto.prototype, "limit", void 0);
//# sourceMappingURL=frontend-cad-user.dto.js.map