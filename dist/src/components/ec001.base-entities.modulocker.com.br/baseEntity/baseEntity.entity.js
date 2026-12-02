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
exports.SystemBaseEntity = exports.SystemBaseSerializeTypes = void 0;
const moment = require("moment");
const typeorm_1 = require("typeorm");
const dotenv = require("dotenv");
const iBaseEntity_1 = require("../../ec010.types.modulocker.com.br/baseEntity/iBaseEntity");
var SystemBaseSerializeTypes;
(function (SystemBaseSerializeTypes) {
    SystemBaseSerializeTypes[SystemBaseSerializeTypes["FULL"] = 0] = "FULL";
    SystemBaseSerializeTypes[SystemBaseSerializeTypes["CUSTOM"] = 1] = "CUSTOM";
})(SystemBaseSerializeTypes || (exports.SystemBaseSerializeTypes = SystemBaseSerializeTypes = {}));
class SystemBaseEntity {
    constructor() {
        dotenv.config();
    }
    getClass() {
        return SystemBaseEntity.constructor.name;
    }
    removeAccent(str) {
        return str?.normalize('NFD').replace(/[\u0300-\u036f]/g, "");
    }
    serialize(type = SystemBaseSerializeTypes.FULL) {
        const copy = this;
        delete copy.idx;
        return copy;
    }
    toJson() {
        return {
            id: this.id,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt,
            state: iBaseEntity_1.EntityLifeState[this.state]
        };
    }
    async deleteOldEntries() {
        const currentType = this.getClass();
        let logs = await this.getOldLogs(currentType);
        let idxes = logs.map((log) => log.idx);
        if (idxes?.length > 0)
            await SystemBaseEntity.dataSource.manager.query(`DELETE FROM ${currentType} WHERE idx IN (${idxes.toString()})`);
    }
    async getOldLogs(currentType) {
        let date = moment().subtract(process.env.LOGS_VALIDITY_PERIOD, process.env.LOGS_VALIDITY_PARAMETER).toDate();
        return SystemBaseEntity.dataSource.manager.find(currentType, {
            where: {
                createdAt: (0, typeorm_1.LessThanOrEqual)(date),
            },
        });
    }
    static setDataSource(dataSource) {
        SystemBaseEntity.dataSource = dataSource;
    }
}
exports.SystemBaseEntity = SystemBaseEntity;
SystemBaseEntity.dataSource = undefined;
__decorate([
    (0, typeorm_1.Index)(),
    (0, typeorm_1.Column)({
        type: 'uuid',
        nullable: false,
        unique: true,
        default: () => "uuid_generate_v4()"
    }),
    __metadata("design:type", String)
], SystemBaseEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({
        type: 'bigint',
    }),
    __metadata("design:type", Number)
], SystemBaseEntity.prototype, "idx", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({
        type: 'timestamptz',
    }),
    __metadata("design:type", Date)
], SystemBaseEntity.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({
        type: 'timestamptz',
    }),
    __metadata("design:type", Date)
], SystemBaseEntity.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: iBaseEntity_1.EntityLifeState,
        nullable: false,
        default: iBaseEntity_1.EntityLifeState.active
    }),
    __metadata("design:type", Number)
], SystemBaseEntity.prototype, "state", void 0);
//# sourceMappingURL=baseEntity.entity.js.map