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
exports.NotifMcmInsertDTO = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
class NotifMcmInsertDTO {
}
exports.NotifMcmInsertDTO = NotifMcmInsertDTO;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "ID do Modulocker",
        example: "1060",
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], NotifMcmInsertDTO.prototype, "idMcm", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Data da Notificação",
        example: "12345678901",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Date),
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], NotifMcmInsertDTO.prototype, "dtNotif", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "ID do Modulocker",
        example: "1060",
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], NotifMcmInsertDTO.prototype, "tpNotif", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "ID do Modulocker",
        example: "1060",
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], NotifMcmInsertDTO.prototype, "tgNotif", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "ID do Modulocker",
        example: "1060",
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], NotifMcmInsertDTO.prototype, "cdNotif", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "ID do Modulocker",
        example: "1060",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], NotifMcmInsertDTO.prototype, "tag", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "ID do Modulocker",
        example: "1060",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], NotifMcmInsertDTO.prototype, "msg", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "ID do Modulocker",
        example: "1060",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], NotifMcmInsertDTO.prototype, "argNotif", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "ID do Modulocker",
        example: "1060",
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], NotifMcmInsertDTO.prototype, "obj", void 0);
//# sourceMappingURL=notifmcm.dto.js.map