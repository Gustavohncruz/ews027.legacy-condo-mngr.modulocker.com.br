"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateFiltersAndOrdenations = void 0;
const common_1 = require("@nestjs/common");
const filter_generator_1 = require("../core/filter-generator");
const filter_types_1 = require("../core/filter-types");
const filter_entity_1 = require("../entity/filter.entity");
const generateFiltersAndOrdenations = (model, isTenant = false) => {
    let filters;
    if (isTenant === true)
        filters = [...filter_generator_1.FilterGenerator.getAttributes(model.name)];
    else
        filters = [
            ...filter_generator_1.FilterGenerator.getFilters(model.name),
            ...filter_generator_1.FilterGenerator.getFilters(filter_entity_1.SystemBaseEntityFull.name),
        ];
    if (!filters || filters.length === 0) {
        throw new common_1.HttpException('Sem registros', 204);
    }
    const results = filters.map((filter) => (0, filter_types_1.serializeFilterInterface)(filter));
    return {
        filters: results,
        ordenations: [],
    };
};
exports.generateFiltersAndOrdenations = generateFiltersAndOrdenations;
//# sourceMappingURL=filter.from.js.map