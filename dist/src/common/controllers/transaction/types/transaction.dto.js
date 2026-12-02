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
exports.MlCredencialDTO = exports.MlLocacaoDTO = exports.MlTransacaoDTO = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
class MlTransacaoDTO {
}
exports.MlTransacaoDTO = MlTransacaoDTO;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "ID da Transação (Identity)",
        example: 1,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MlTransacaoDTO.prototype, "idTransacao", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "ID do usuário de origem",
        example: 100,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MlTransacaoDTO.prototype, "idUsuarioSource", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "ID do usuário de destino",
        example: 200,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MlTransacaoDTO.prototype, "idUsuarioDest", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Data e hora da transação",
        type: Date,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], MlTransacaoDTO.prototype, "dhTransacao", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Tipo de transação",
        example: 1,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MlTransacaoDTO.prototype, "tpTransacao", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Forma de envio",
        example: 0,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MlTransacaoDTO.prototype, "formaEnvio", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Forma de retirada",
        example: 0,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MlTransacaoDTO.prototype, "formaRetirada", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Origem da transação",
        example: 0,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MlTransacaoDTO.prototype, "origem", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Status da transação",
        example: 0,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MlTransacaoDTO.prototype, "stTransacao", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Senha/Password da transação",
        example: "senha123",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], MlTransacaoDTO.prototype, "psw", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Data e hora da comunicação",
        type: Date,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], MlTransacaoDTO.prototype, "dhComm", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Comprovante da transação",
        example: "comp_123456",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], MlTransacaoDTO.prototype, "comprovante", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Data do status da transação",
        type: Date,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], MlTransacaoDTO.prototype, "dtStTransacao", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "UUID da transação",
        example: "550E8400-E29B-41D4-A716-446655440000",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], MlTransacaoDTO.prototype, "uuidTransacao", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "ID do Entregador",
        example: 5,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MlTransacaoDTO.prototype, "entregador", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Modo de delivery",
        example: 1,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MlTransacaoDTO.prototype, "deliveryMode", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Flag de notificação",
        example: 0,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MlTransacaoDTO.prototype, "flgNotif", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Data de validade",
        example: 0,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], MlTransacaoDTO.prototype, "dhValidity", void 0);
class MlLocacaoDTO {
}
exports.MlLocacaoDTO = MlLocacaoDTO;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "ID da Locação (Identity)",
        example: 1,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MlLocacaoDTO.prototype, "idLocacao", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "ID da transação associada",
        example: 10,
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MlLocacaoDTO.prototype, "idTransacao", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "ID do Box",
        example: 2,
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MlLocacaoDTO.prototype, "idBox", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Data e hora de início",
        type: Date,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], MlLocacaoDTO.prototype, "dhInicio", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Data e hora de fim",
        type: Date,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], MlLocacaoDTO.prototype, "dhFim", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "QRCode gerado para locação",
        example: "qrcode_data_string",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], MlLocacaoDTO.prototype, "qrCode", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "ID do MCM",
        example: 1,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MlLocacaoDTO.prototype, "idMcm", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Data e hora início COMM",
        type: Date,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], MlLocacaoDTO.prototype, "dhInicioComm", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Data e hora fim COMM",
        type: Date,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], MlLocacaoDTO.prototype, "dhFimComm", void 0);
class MlCredencialDTO {
}
exports.MlCredencialDTO = MlCredencialDTO;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "ID da Credencial (Identity)",
        example: 1,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MlCredencialDTO.prototype, "idCredencial", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "ID da transação associada",
        example: 10,
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MlCredencialDTO.prototype, "idTransacao", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "ID do usuário associado",
        example: 100,
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], MlCredencialDTO.prototype, "idUsuario", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "QRCode da credencial",
        example: "qrcode_credencial_string",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], MlCredencialDTO.prototype, "qrCode", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Senha/Password da credencial",
        example: "hash_senha_123",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], MlCredencialDTO.prototype, "psw", void 0);
//# sourceMappingURL=transaction.dto.js.map