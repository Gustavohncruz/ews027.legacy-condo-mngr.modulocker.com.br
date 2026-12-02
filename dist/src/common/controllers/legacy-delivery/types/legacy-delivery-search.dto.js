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
exports.LegacyDeliveryPickupExtendedWhatsappDto = exports.LegacyDeliveryActionDto = exports.LegacyDeliverySearchDto = exports.LegacySearchOrderDto = exports.LegacyFilterClauseDto = void 0;
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
class LegacyFilterClauseDto {
}
exports.LegacyFilterClauseDto = LegacyFilterClauseDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], LegacyFilterClauseDto.prototype, "attribute", void 0);
__decorate([
    (0, class_validator_1.IsIn)(['eq', 'in', 'gte', 'lte', 'gt', 'lt', 'between', 'like']),
    __metadata("design:type", String)
], LegacyFilterClauseDto.prototype, "operator", void 0);
__decorate([
    (0, class_validator_1.Allow)(),
    __metadata("design:type", Object)
], LegacyFilterClauseDto.prototype, "value", void 0);
class LegacySearchOrderDto {
}
exports.LegacySearchOrderDto = LegacySearchOrderDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], LegacySearchOrderDto.prototype, "attribute", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['asc', 'desc']),
    __metadata("design:type", String)
], LegacySearchOrderDto.prototype, "direction", void 0);
class LegacyDeliverySearchDto {
}
exports.LegacyDeliverySearchDto = LegacyDeliverySearchDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], LegacyDeliverySearchDto.prototype, "query", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => LegacyFilterClauseDto),
    __metadata("design:type", Array)
], LegacyDeliverySearchDto.prototype, "filters", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => LegacyFilterClauseDto),
    __metadata("design:type", Array)
], LegacyDeliverySearchDto.prototype, "not", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => LegacySearchOrderDto),
    __metadata("design:type", LegacySearchOrderDto)
], LegacyDeliverySearchDto.prototype, "order", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], LegacyDeliverySearchDto.prototype, "limit", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], LegacyDeliverySearchDto.prototype, "offset", void 0);
class LegacyDeliveryActionDto {
}
exports.LegacyDeliveryActionDto = LegacyDeliveryActionDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], LegacyDeliveryActionDto.prototype, "notes", void 0);
class LegacyDeliveryPickupExtendedWhatsappDto {
}
exports.LegacyDeliveryPickupExtendedWhatsappDto = LegacyDeliveryPickupExtendedWhatsappDto;
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], LegacyDeliveryPickupExtendedWhatsappDto.prototype, "phone", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], LegacyDeliveryPickupExtendedWhatsappDto.prototype, "name", void 0);
//# sourceMappingURL=legacy-delivery-search.dto.js.map