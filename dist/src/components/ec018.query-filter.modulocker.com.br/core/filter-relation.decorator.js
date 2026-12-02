"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FilterRelation = void 0;
const common_1 = require("@nestjs/common");
const filter_generator_1 = require("./filter-generator");
const FilterRelation = (data) => {
    return (target, propertyKey) => {
        common_1.Logger.debug('relation alias:' + data.alias, 'filter-relation');
        common_1.Logger.debug('relation path:' + data.relationPath, 'filter-relation');
        const relationFilter = {
            name: data.alias,
            operators: data.operators,
            enumValues: data.enumValues,
            relationPath: data.relationPath,
            isRelation: true,
        };
        filter_generator_1.FilterGenerator.addAttribute(target.constructor.prototype.constructor.name, relationFilter);
        (0, common_1.SetMetadata)(data.alias, relationFilter);
    };
};
exports.FilterRelation = FilterRelation;
//# sourceMappingURL=filter-relation.decorator.js.map