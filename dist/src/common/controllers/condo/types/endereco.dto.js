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
exports.EnderecoDTO = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const cidade_dto_1 = require("./cidade.dto");
class EnderecoDTO {
}
exports.EnderecoDTO = EnderecoDTO;
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], EnderecoDTO.prototype, "idEndereco", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsAscii)({ message: 'Logradouro não pode conter acentos ou caracteres especiais.' }),
    __metadata("design:type", String)
], EnderecoDTO.prototype, "logradouro", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], EnderecoDTO.prototype, "numero", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsAscii)({ message: 'Complemento não pode conter acentos ou caracteres especiais.' }),
    __metadata("design:type", String)
], EnderecoDTO.prototype, "complemento", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsAscii)({ message: 'Bairro não pode conter acentos ou caracteres especiais.' }),
    __metadata("design:type", String)
], EnderecoDTO.prototype, "bairro", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)({ message: 'O CEP não pode estar vazio.' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^[0-9]{8}$/, { message: 'O CEP deve conter exatamente 8 números, sem traços ou espaços.' }),
    __metadata("design:type", String)
], EnderecoDTO.prototype, "cep", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => cidade_dto_1.CidadeDTO),
    __metadata("design:type", cidade_dto_1.CidadeDTO)
], EnderecoDTO.prototype, "cidade", void 0);
//# sourceMappingURL=endereco.dto.js.map