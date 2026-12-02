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
exports.TransactionUpdateDTO = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const delivery_types_1 = require("../../../../components/ec010.types.modulocker.com.br/ews006/delivery/delivery-types");
class TransactionUpdateDTO {
}
exports.TransactionUpdateDTO = TransactionUpdateDTO;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "UUID Transação",
        example: 1,
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], TransactionUpdateDTO.prototype, "uuidTransaction", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Data de Início da Transação",
        example: "2026-04-28T11:57:59.000Z",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], TransactionUpdateDTO.prototype, "dhStart", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Data do Fim da Transação",
        example: "2026-04-28T11:57:59.000Z",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], TransactionUpdateDTO.prototype, "dhEnd", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Status",
        example: 1,
    }),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], TransactionUpdateDTO.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Validade da Transação",
        example: "2026-04-28T11:57:59.000Z",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], TransactionUpdateDTO.prototype, "dhValidity", void 0);
//# sourceMappingURL=transaction-update.dto.js.map