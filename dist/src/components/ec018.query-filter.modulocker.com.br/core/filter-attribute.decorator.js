"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FilterAttribute = void 0;
const common_1 = require("@nestjs/common");
const filter_generator_1 = require("./filter-generator");
const FilterAttribute = (data) => {
    return (target, propertyKey) => {
        const attributeName = data.name || propertyKey;
        common_1.Logger.debug('attribute name:' + attributeName, 'filter-attribute');
        const filterData = {
            ...data,
            propertyKey: propertyKey
        };
        filter_generator_1.FilterGenerator.addAttribute(target.constructor.name, filterData);
        (0, common_1.SetMetadata)(attributeName, filterData);
    };
};
exports.FilterAttribute = FilterAttribute;
//# sourceMappingURL=filter-attribute.decorator.js.map