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
exports.ComplementDefaultInsertDTO = void 0;
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
const complementDefault_dto_1 = require("../../complementDefault/types/complementDefault.dto");
class ComplementDefaultInsertDTO {
}
exports.ComplementDefaultInsertDTO = ComplementDefaultInsertDTO;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "Serial number do Modulocker",
        example: "SN123456789",
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ComplementDefaultInsertDTO.prototype, "snMcm", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: "Complemento Padrão utilizado no Modulocker",
        type: [complementDefault_dto_1.ComplementDefaultDTO],
        example: [
            { uuidTipoComplemento: "16319AED-9CA1-4736-A5DD-EDF2C4FBDFBE", vlcomplemento: "1" },
            { uuidTipoComplemento: "16319AED-9CA1-4736-A5DD-EDF2C4FBDFBE", vlcomplemento: "2" },
            { uuidTipoComplemento: "16319AED-9CA1-4736-A5DD-EDF2C4FBDFBE", vlcomplemento: "3" },
            { uuidTipoComplemento: "16319AED-9CA1-4736-A5DD-EDF2C4FBDFBE", vlcomplemento: "4" },
            { uuidTipoComplemento: "16319AED-9CA1-4736-A5DD-EDF2C4FBDFBE", vlcomplemento: "5" },
            { uuidTipoComplemento: "16319AED-9CA1-4736-A5DD-EDF2C4FBDFBE", vlcomplemento: "6" },
            { uuidTipoComplemento: "16319AED-9CA1-4736-A5DD-EDF2C4FBDFBE", vlcomplemento: "7" },
            { uuidTipoComplemento: "16319AED-9CA1-4736-A5DD-EDF2C4FBDFBE", vlcomplemento: "8" },
            { uuidTipoComplemento: "21259ABD-2AA9-1830-A4EE-BAD1C5GAFDCF", vlcomplemento: "A" },
            { uuidTipoComplemento: "21259ABD-2AA9-1830-A4EE-BAD1C5GAFDCF", vlcomplemento: "B" }
        ]
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => complementDefault_dto_1.ComplementDefaultDTO),
    __metadata("design:type", Array)
], ComplementDefaultInsertDTO.prototype, "complementoPadrao", void 0);
//# sourceMappingURL=complementDefault-insert.dto.js.map