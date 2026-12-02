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
exports.ModuleInsertDTO = void 0;
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const nodeTemplate_update_dto_1 = require("../../nodeTemplate/type/nodeTemplate-update.dto");
const swagger_1 = require("@nestjs/swagger");
class ModuleInsertDTO {
}
exports.ModuleInsertDTO = ModuleInsertDTO;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "Serial number",
        example: "SN123456789",
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ModuleInsertDTO.prototype, "snMcm", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "Lista de boxes",
        type: [nodeTemplate_update_dto_1.TemplateNodeDTO],
        example: [
            {
                "tag": 1,
                "size": "M",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 0,
                "graphSlot": 1,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 2,
                "size": "P",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 2,
                "graphSlot": 2,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 3,
                "size": "P",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 3,
                "graphSlot": 3,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 4,
                "size": "P",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 4,
                "graphSlot": 4,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 5,
                "size": "P",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 5,
                "graphSlot": 5,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 6,
                "size": "P",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 6,
                "graphSlot": 6,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 7,
                "size": "M",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 7,
                "graphSlot": 8,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 8,
                "size": "P",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 9,
                "graphSlot": 9,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 9,
                "size": "GG",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 10,
                "graphSlot": 13,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 10,
                "size": "M",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 14,
                "graphSlot": 15,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 11,
                "size": "P",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 16,
                "graphSlot": 16,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 12,
                "size": "P",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 17,
                "graphSlot": 17,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 255,
                "size": "C",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 18,
                "graphSlot": 20,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 13,
                "size": "P",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 21,
                "graphSlot": 21,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 14,
                "size": "G",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 22,
                "graphSlot": 24,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 15,
                "size": "P",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 25,
                "graphSlot": 25,
                "isTamper": false,
                "isReserved": false
            },
            {
                "tag": 16,
                "size": "M",
                "isThermal": false,
                "isHandi": false,
                "isRegularReservable": false,
                "slot": 26,
                "graphSlot": 27,
                "isTamper": false,
                "isReserved": false
            }
        ]
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => nodeTemplate_update_dto_1.TemplateNodeDTO),
    __metadata("design:type", Array)
], ModuleInsertDTO.prototype, "box", void 0);
//# sourceMappingURL=module-insert.dto.js.map