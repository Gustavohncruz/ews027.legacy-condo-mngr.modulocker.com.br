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
exports.IntegratorUserUpdateDto = void 0;
const class_validator_1 = require("class-validator");
class IntegratorUserUpdateDto {
}
exports.IntegratorUserUpdateDto = IntegratorUserUpdateDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], IntegratorUserUpdateDto.prototype, "NOME", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^[0-9]+$/, { message: 'Telefone inválido (formato não numérico ou vazio).' }),
    (0, class_validator_1.MinLength)(10, { message: 'Telefone inválido (quantidade de dígitos insuficiente).' }),
    __metadata("design:type", String)
], IntegratorUserUpdateDto.prototype, "TELEFONE", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], IntegratorUserUpdateDto.prototype, "UUIDUSUARIO", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], IntegratorUserUpdateDto.prototype, "FLCADEIRANTE", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], IntegratorUserUpdateDto.prototype, "FLRECEIVEINCOMMONBOXES", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], IntegratorUserUpdateDto.prototype, "FLUSERADM", void 0);
//# sourceMappingURL=integrator-user-update.dto.js.map