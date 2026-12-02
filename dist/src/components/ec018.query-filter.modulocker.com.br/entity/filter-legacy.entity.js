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
exports.SystemBaseEntityLegacyFull = void 0;
const typeorm_1 = require("typeorm");
const filter_entity_interface_1 = require("./filter-entity.interface");
const filter_attribute_decorator_1 = require("../core/filter-attribute.decorator");
const filter_types_1 = require("../core/filter-types");
class SystemBaseEntityLegacyFull {
    serialize() {
        let item = { ...this };
        item['state'] = filter_entity_interface_1.EntityLifeState[this.state];
        delete item['idx'];
        const keys = Object.keys(item);
        for (const key of keys) {
            if (item[key] === null) {
                delete item[key];
            }
            else if (item[key] instanceof SystemBaseEntityLegacyFull) {
                item[key] = item[key].serialize();
            }
            else if (Array.isArray(item[key])) {
                item[key] = item[key].map(arrayItem => {
                    if (arrayItem instanceof SystemBaseEntityLegacyFull) {
                        return arrayItem.serialize();
                    }
                    return arrayItem;
                });
            }
            else if (typeof item[key] === 'object' && item[key] !== null) {
                if (item[key] instanceof SystemBaseEntityLegacyFull) {
                    item[key] = item[key].serialize();
                }
            }
        }
        return item;
    }
}
exports.SystemBaseEntityLegacyFull = SystemBaseEntityLegacyFull;
__decorate([
    (0, filter_attribute_decorator_1.FilterAttribute)({
        name: 'id',
        operators: [filter_types_1.FilterOperatorsDef.eq, filter_types_1.FilterOperatorsDef.like, filter_types_1.FilterOperatorsDef.in],
    }),
    (0, typeorm_1.Index)(),
    (0, typeorm_1.Column)({
        type: 'uniqueidentifier',
        nullable: false,
        unique: true,
        default: () => 'NEWID()',
    }),
    __metadata("design:type", String)
], SystemBaseEntityLegacyFull.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'bigint',
    }),
    __metadata("design:type", Number)
], SystemBaseEntityLegacyFull.prototype, "idx", void 0);
__decorate([
    (0, filter_attribute_decorator_1.FilterAttribute)({
        name: 'createdAt',
        operators: [
            filter_types_1.FilterOperatorsDef.eq,
            filter_types_1.FilterOperatorsDef.between,
            filter_types_1.FilterOperatorsDef.lte,
            filter_types_1.FilterOperatorsDef.gte,
        ],
    }),
    (0, typeorm_1.CreateDateColumn)({
        type: 'datetimeoffset',
    }),
    __metadata("design:type", Date)
], SystemBaseEntityLegacyFull.prototype, "createdAt", void 0);
__decorate([
    (0, filter_attribute_decorator_1.FilterAttribute)({
        name: 'updatedAt',
        operators: [
            filter_types_1.FilterOperatorsDef.eq,
            filter_types_1.FilterOperatorsDef.between,
            filter_types_1.FilterOperatorsDef.lte,
            filter_types_1.FilterOperatorsDef.gte,
        ],
    }),
    (0, typeorm_1.UpdateDateColumn)({
        type: 'datetimeoffset',
    }),
    __metadata("design:type", Date)
], SystemBaseEntityLegacyFull.prototype, "updatedAt", void 0);
__decorate([
    (0, filter_attribute_decorator_1.FilterAttribute)({
        name: 'state',
        operators: [filter_types_1.FilterOperatorsDef.eq, filter_types_1.FilterOperatorsDef.in],
        enumValues: ['active', 'inactive', 'toDeleteLater', 'locked'],
    }),
    (0, typeorm_1.Column)({
        type: 'varchar',
        length: 20,
        nullable: false,
        default: filter_entity_interface_1.EntityLifeState.active,
    }),
    __metadata("design:type", Number)
], SystemBaseEntityLegacyFull.prototype, "state", void 0);
//# sourceMappingURL=filter-legacy.entity.js.map