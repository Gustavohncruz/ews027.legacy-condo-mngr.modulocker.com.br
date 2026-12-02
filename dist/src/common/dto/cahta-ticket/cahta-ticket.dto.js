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
exports.DecodeTicketDto = exports.GenerateTicketDto = exports.DailyRestrictionDto = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
class DailyRestrictionDto {
}
exports.DailyRestrictionDto = DailyRestrictionDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], DailyRestrictionDto.prototype, "dayOfWeek", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], DailyRestrictionDto.prototype, "timeStart", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], DailyRestrictionDto.prototype, "timeEnd", void 0);
class GenerateTicketDto {
}
exports.GenerateTicketDto = GenerateTicketDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], GenerateTicketDto.prototype, "connID", void 0);
__decorate([
    (0, class_validator_1.IsHexadecimal)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], GenerateTicketDto.prototype, "deviceSeed", void 0);
__decorate([
    (0, class_validator_1.IsHexadecimal)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], GenerateTicketDto.prototype, "ticketUid", void 0);
__decorate([
    (0, class_validator_1.IsHexadecimal)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], GenerateTicketDto.prototype, "deviceId", void 0);
__decorate([
    (0, class_validator_1.IsHexadecimal)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], GenerateTicketDto.prototype, "userUid", void 0);
__decorate([
    (0, class_validator_1.IsHexadecimal)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], GenerateTicketDto.prototype, "magic", void 0);
__decorate([
    (0, class_validator_1.IsHexadecimal)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], GenerateTicketDto.prototype, "secretMask", void 0);
__decorate([
    (0, class_validator_1.IsHexadecimal)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], GenerateTicketDto.prototype, "appSeed", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(255),
    __metadata("design:type", Number)
], GenerateTicketDto.prototype, "accessCount", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(255),
    __metadata("design:type", Number)
], GenerateTicketDto.prototype, "passwordTimeout", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(255),
    __metadata("design:type", Number)
], GenerateTicketDto.prototype, "passwordTryCount", void 0);
__decorate([
    (0, class_validator_1.IsISO8601)(),
    __metadata("design:type", String)
], GenerateTicketDto.prototype, "datetimeStart", void 0);
__decorate([
    (0, class_validator_1.IsISO8601)(),
    __metadata("design:type", String)
], GenerateTicketDto.prototype, "datetimeEnd", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMinSize)(7),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => DailyRestrictionDto),
    __metadata("design:type", Array)
], GenerateTicketDto.prototype, "dailyRestriction", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], GenerateTicketDto.prototype, "sessionTime", void 0);
__decorate([
    (0, class_validator_1.IsHexadecimal)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], GenerateTicketDto.prototype, "phoneUid", void 0);
__decorate([
    (0, class_validator_1.IsHexadecimal)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], GenerateTicketDto.prototype, "doItAddress", void 0);
__decorate([
    (0, class_validator_1.IsHexadecimal)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], GenerateTicketDto.prototype, "doItType", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], GenerateTicketDto.prototype, "doItContent", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], GenerateTicketDto.prototype, "ack", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], GenerateTicketDto.prototype, "seq", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(-24),
    (0, class_validator_1.Max)(24),
    __metadata("design:type", Number)
], GenerateTicketDto.prototype, "timeZone", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], GenerateTicketDto.prototype, "pwdHash", void 0);
class DecodeTicketDto {
}
exports.DecodeTicketDto = DecodeTicketDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], DecodeTicketDto.prototype, "connID", void 0);
__decorate([
    (0, class_validator_1.IsHexadecimal)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], DecodeTicketDto.prototype, "deviceSeed", void 0);
__decorate([
    (0, class_validator_1.IsBase64)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], DecodeTicketDto.prototype, "ticket", void 0);
//# sourceMappingURL=cahta-ticket.dto.js.map