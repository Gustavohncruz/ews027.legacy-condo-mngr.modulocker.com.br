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
exports.LegacyInspectionOpenWhatsappDto = exports.LegacyInspectionOpenDto = exports.LegacyInspectionGuestDto = void 0;
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
let LegacyInspectionSingleRecipient = class LegacyInspectionSingleRecipient {
    validate(_value, args) {
        const dto = args.object;
        return (dto.userId != null) !== (dto.guest != null);
    }
    defaultMessage() {
        return 'informe exatamente um destinatário: userId ou guest';
    }
};
LegacyInspectionSingleRecipient = __decorate([
    (0, class_validator_1.ValidatorConstraint)({ name: 'legacyInspectionSingleRecipient' })
], LegacyInspectionSingleRecipient);
class LegacyInspectionGuestDto {
}
exports.LegacyInspectionGuestDto = LegacyInspectionGuestDto;
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], LegacyInspectionGuestDto.prototype, "phone", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], LegacyInspectionGuestDto.prototype, "name", void 0);
class LegacyInspectionOpenDto {
}
exports.LegacyInspectionOpenDto = LegacyInspectionOpenDto;
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], LegacyInspectionOpenDto.prototype, "serialNumber", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], LegacyInspectionOpenDto.prototype, "tag", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], LegacyInspectionOpenDto.prototype, "expiresIntervalHours", void 0);
__decorate([
    (0, class_validator_1.ValidateIf)((dto) => dto.userId != null || dto.guest == null),
    (0, class_validator_1.Validate)(LegacyInspectionSingleRecipient),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], LegacyInspectionOpenDto.prototype, "userId", void 0);
__decorate([
    (0, class_validator_1.ValidateIf)((dto) => dto.guest != null),
    (0, class_validator_1.Validate)(LegacyInspectionSingleRecipient),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => LegacyInspectionGuestDto),
    __metadata("design:type", LegacyInspectionGuestDto)
], LegacyInspectionOpenDto.prototype, "guest", void 0);
class LegacyInspectionOpenWhatsappDto extends LegacyInspectionOpenDto {
}
exports.LegacyInspectionOpenWhatsappDto = LegacyInspectionOpenWhatsappDto;
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], LegacyInspectionOpenWhatsappDto.prototype, "phone", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(3),
    __metadata("design:type", String)
], LegacyInspectionOpenWhatsappDto.prototype, "name", void 0);
//# sourceMappingURL=legacy-inspection.dto.js.map