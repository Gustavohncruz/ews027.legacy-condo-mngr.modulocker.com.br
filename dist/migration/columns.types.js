"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.baseColumns = void 0;
const filter_entity_interface_1 = require("../src/components/ec018.query-filter.modulocker.com.br/entity/filter-entity.interface");
const enum_helper_1 = require("./enum-helper");
exports.baseColumns = [
    {
        name: 'id',
        type: 'uuid',
        isNullable: false,
        isUnique: true,
        default: "uuid_generate_v4()"
    },
    {
        name: 'idx',
        type: 'bigint',
        isNullable: false,
        isUnique: true,
        isGenerated: true,
        generationStrategy: 'increment'
    },
    {
        name: 'createdAt',
        type: 'timestamptz',
        default: "now()"
    },
    {
        name: 'updatedAt',
        type: 'timestamptz',
        default: "now()",
    },
    {
        name: 'state',
        type: 'enum',
        enum: (0, enum_helper_1.getEnumValues)(filter_entity_interface_1.EntityLifeState),
        enumName: 'EntityLifeState',
        default: "'0'"
    },
    {
        name: 'searchTsv',
        type: 'tsvector',
        isNullable: true,
        select: false,
    }
];
//# sourceMappingURL=columns.types.js.map